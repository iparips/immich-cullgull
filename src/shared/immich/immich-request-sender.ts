import type { FetchFn } from '../wire/models/fetch-fn'
import { ImmichError } from './immich-error'

const UNAUTHORISED = 401
const NO_CONTENT = 204

/**
 * Sends each request to Immich, and turns a refusal into an ImmichError. The only class holding
 * the API key.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class ImmichRequestSender {
  private readonly serverUrl: string

  constructor(
    serverUrl: string,
    private readonly apiKey: string,
    private readonly fetchFn: FetchFn,
  ) {
    this.serverUrl = serverUrl.replace(/\/+$/, '')
  }

  async sendJson<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await this.send(path, {
      method,
      headers: { 'x-api-key': this.apiKey, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    return (response.status === NO_CONTENT ? undefined : await response.json()) as T
  }

  /** fetch adds the content type, which names the form's boundary. */
  async sendForm<T>(path: string, form: FormData): Promise<T> {
    const headers = { 'x-api-key': this.apiKey }
    const response = await this.send(path, { method: 'POST', headers, body: form })
    return (await response.json()) as T
  }

  fetchImage(path: string, signal: AbortSignal): Promise<Response> {
    return this.send(path, { method: 'GET', headers: { 'x-api-key': this.apiKey }, signal })
  }

  private async send(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchFn(`${this.serverUrl}${path}`, init).catch(
      (error: unknown) => {
        if (init.signal?.aborted) throw error
        throw new ImmichError(`Could not reach Immich at ${this.serverUrl}`, null)
      },
    )
    if (response.ok) return response
    throw new ImmichError(
      this.describeStatus(response.status, `${init.method} ${path}`),
      response.status,
      await ImmichRequestSender.readReason(response),
    )
  }

  /** Null when the answer does not say. */
  private static async readReason(response: Response): Promise<string | null> {
    const answer = (await response.json().catch(() => null)) as {
      message?: string | string[]
    } | null
    const texts = [answer?.message ?? []].flat()
    return texts.length === 0 ? null : texts.join(', ')
  }

  private describeStatus(status: number, call: string): string {
    return status === UNAUTHORISED
      ? 'Immich rejected the API key'
      : `Immich answered ${status} to ${call}`
  }
}

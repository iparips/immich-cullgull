import type { FetchFn } from '../wire/models/fetch-fn'

/**
 * Calls the server a page came from.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 */
export class JsonClient {
  constructor(private readonly fetchFn: FetchFn) {}

  async readJson<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await this.send(path, signal ? { signal } : {})
    return (await response.json()) as T
  }

  async postJson<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {
    const response = await this.send(path, { method: 'POST', body: JSON.stringify(body), signal })
    return (await response.json()) as T
  }

  async putJson<T>(path: string, body: object): Promise<T> {
    const response = await this.send(path, { method: 'PUT', body: JSON.stringify(body) })
    return (await response.json()) as T
  }

  /** Throws with the server's message when it refuses. */
  async send(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchFn(path, init)
    if (response.ok) return response
    const { message } = (await response.json()) as { message: string }
    throw new Error(message)
  }
}

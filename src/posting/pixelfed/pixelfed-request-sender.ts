import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import type { PixelfedSession } from './models/pixelfed-session'
import { PixelfedError } from './pixelfed-error'
import { PixelfedRefusal } from './pixelfed-refusal'
import { ServerAddress } from './server-address'

const DEFAULT_TIMEOUT_MS = 30_000

export interface PixelfedCall {
  method: 'GET' | 'POST'
  path: string
  body?: object | FormData
  headers?: Record<string, string>
  /** 30 seconds when left out. */
  timeoutMs?: number
}

interface PixelfedAnswer {
  response: Response
  /** Null when it is not a JSON object or list. */
  json: object | null
}

/**
 * Sends each request to a Pixelfed server, and turns a refusal into a PixelfedError.
 *
 * Externals:
 * - Pixelfed API: reads, writes
 */
export class PixelfedRequestSender {
  constructor(private readonly fetchFn: FetchFn) {}

  /** Null when a 2xx answer is not JSON. Throws PixelfedError otherwise than on 2xx. */
  async sendJson<T>(session: PixelfedSession, call: PixelfedCall): Promise<T | null> {
    const { response, json } = await this.fetchAnswer(session, call)
    if (response.ok) return json as T | null
    throw PixelfedRequestSender.buildError(session.server, response, json)
  }

  private async fetchAnswer(session: PixelfedSession, call: PixelfedCall): Promise<PixelfedAnswer> {
    const init = PixelfedRequestSender.buildInit(session, call)
    try {
      const response = await this.fetchFn(`${session.server}${call.path}`, init)
      return { response, json: PixelfedRequestSender.parseJson(await response.text()) }
    } catch {
      throw PixelfedError.unreachable(session.server)
    }
  }

  private static buildInit(session: PixelfedSession, call: PixelfedCall): RequestInit {
    const { body } = call
    const isForm = body instanceof FormData
    return {
      method: call.method,
      headers: {
        accept: 'application/json',
        // fetch names a form's content type itself, with the form's boundary.
        ...(body && !isForm ? { 'content-type': 'application/json' } : {}),
        ...(session.token === null ? {} : { authorization: `Bearer ${session.token}` }),
        ...call.headers,
      },
      body: isForm ? body : JSON.stringify(body),
      // Following one would carry the token to another address.
      redirect: 'manual',
      signal: AbortSignal.timeout(call.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    }
  }

  private static parseJson(text: string): object | null {
    try {
      const value: unknown = JSON.parse(text)
      return typeof value === 'object' ? value : null
    } catch {
      return null
    }
  }

  private static buildError(
    server: string,
    { status, headers }: Response,
    json: object | null,
  ): PixelfedError {
    const otherHost = PixelfedRequestSender.findOtherHost(server, headers.get('location'))
    if (otherHost !== null) return PixelfedError.redirected(server, otherHost, status)
    if (json === null) return PixelfedError.notPixelfed(server, status)
    return PixelfedRefusal.build(server, status, json)
  }

  /** Null when the answer points nowhere, or back to the same server. */
  private static findOtherHost(server: string, location: string | null): string | null {
    const url = location === null ? null : URL.parse(location, server)
    return url === null || url.origin === server ? null : ServerAddress.getHost(url.origin)
  }
}

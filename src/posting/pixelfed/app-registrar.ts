import { PixelfedApp } from './models/pixelfed-app'
import { PixelfedSession } from './models/pixelfed-session'
import { PixelfedError } from './pixelfed-error'
import type { PixelfedRequestSender } from './pixelfed-request-sender'
import { TokenForm } from './token-form'

const MADE_UP_CODE = 'cullgull-check'

interface AppAnswer {
  client_id?: string
  client_secret?: string
}

/**
 * Registers Cullgull with a Pixelfed server, and checks that the server accepts it.
 *
 * Externals:
 * - Pixelfed API: reads, writes
 */
export class AppRegistrar {
  constructor(
    private readonly sender: PixelfedRequestSender,
    private readonly callbackUrl: string,
  ) {}

  async register(server: string): Promise<PixelfedApp> {
    const answer = await this.sender.sendJson<AppAnswer>(new PixelfedSession(server, null), {
      method: 'POST',
      path: '/api/v1/apps',
      body: { client_name: 'Cullgull', redirect_uris: this.callbackUrl, scopes: 'read write' },
    })
    if (answer?.client_id && answer.client_secret) {
      return new PixelfedApp(server, answer.client_id, answer.client_secret)
    }
    throw PixelfedError.notPixelfed(server)
  }

  /** The error when the server answers invalid_client. Null when it knows the app. */
  async findRefusal(app: PixelfedApp): Promise<PixelfedError | null> {
    const call = {
      method: 'POST',
      path: '/oauth/token',
      body: TokenForm.build(app, this.callbackUrl, MADE_UP_CODE),
    } as const
    return this.sender.sendJson(new PixelfedSession(app.server, null), call).then(
      () => null,
      (error: unknown) => AppRegistrar.readRefusal(error),
    )
  }

  /** Any other 4xx answer refuses only the made-up code. */
  private static readRefusal(error: unknown): PixelfedError | null {
    if (!(error instanceof PixelfedError)) throw error
    if (error.code === 'invalid_client') return error
    if (AppRegistrar.isClientError(error.status)) return null
    throw error
  }

  private static isClientError(status: number | null): boolean {
    return status !== null && status >= 400 && status < 500
  }
}

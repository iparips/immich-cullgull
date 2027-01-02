import { AccessToken } from './models/access-token'
import type { PixelfedApp } from './models/pixelfed-app'
import { PixelfedSession } from './models/pixelfed-session'
import { PixelfedError } from './pixelfed-error'
import type { PixelfedRequestSender } from './pixelfed-request-sender'
import { TokenForm } from './token-form'

const MS_PER_SECOND = 1000

interface TokenAnswer {
  access_token?: string
  expires_in?: number
}

/**
 * Builds the address to approve a sign-in at, and trades the code it gives for an access token.
 *
 * Externals:
 * - Pixelfed API: reads, writes
 */
export class SignInClient {
  constructor(
    private readonly sender: PixelfedRequestSender,
    private readonly callbackUrl: string,
    private readonly nowFn: () => number,
  ) {}

  buildAuthorizeUrl(app: PixelfedApp, state: string): string {
    const query = new URLSearchParams({
      client_id: app.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: 'read write',
      state,
    })
    return `${app.server}/oauth/authorize?${query}`
  }

  async exchangeCode(app: PixelfedApp, code: string): Promise<AccessToken> {
    const answer = await this.sender.sendJson<TokenAnswer>(new PixelfedSession(app.server, null), {
      method: 'POST',
      path: '/oauth/token',
      body: TokenForm.build(app, this.callbackUrl, code),
    })
    if (answer?.access_token && answer.expires_in) {
      const expiresAt = new Date(this.nowFn() + answer.expires_in * MS_PER_SECOND)
      return new AccessToken(answer.access_token, expiresAt.toISOString())
    }
    throw PixelfedError.notPixelfed(app.server)
  }
}

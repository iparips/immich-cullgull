import type { PixelfedSession } from './models/pixelfed-session'
import { PixelfedError } from './pixelfed-error'
import type { PixelfedRequestSender } from './pixelfed-request-sender'

export interface PixelfedProfile {
  id: string
  username: string
}

/**
 * Reads whose account an access token is for.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class AccountReader {
  constructor(private readonly sender: PixelfedRequestSender) {}

  async readProfile(session: PixelfedSession): Promise<PixelfedProfile> {
    const answer = await this.sender.sendJson<Partial<PixelfedProfile>>(session, {
      method: 'GET',
      path: '/api/v1/accounts/verify_credentials',
    })
    if (answer?.id && answer.username) return { id: answer.id, username: answer.username }
    throw PixelfedError.notPixelfed(session.server)
  }
}

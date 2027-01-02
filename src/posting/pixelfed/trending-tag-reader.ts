import type { PixelfedSession } from './models/pixelfed-session'
import { PixelfedError } from './pixelfed-error'
import type { PixelfedRequestSender } from './pixelfed-request-sender'

/**
 * Reads the hashtags that are used most on a Pixelfed server now.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class TrendingTagReader {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /** Without #, most used first. Throws PixelfedError, also when the answer is no list. */
  async readTags(session: PixelfedSession): Promise<string[]> {
    const answer = await this.sender.sendJson<unknown>(session, {
      method: 'GET',
      path: '/api/v1.1/discover/posts/hashtags',
    })
    if (!Array.isArray(answer)) throw PixelfedError.notPixelfed(session.server)
    return answer
      .map((tag) => (tag as { hashtag?: unknown } | null)?.hashtag)
      .filter((hashtag) => typeof hashtag === 'string')
  }
}

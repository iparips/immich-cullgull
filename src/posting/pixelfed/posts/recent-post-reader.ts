import type { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import type { PixelfedRequestSender } from '../pixelfed-request-sender'
import { RemotePost } from './models/remote-post'

const PAGE_SIZE = '40'

/**
 * Reads an account's own posts, a page at a time.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class RecentPostReader {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /**
   * Up to 40, newest first, older than beforeId when given. Throws PixelfedError rather than leave
   * out a post it cannot read, since that one could be the post looked for.
   */
  async readPage(
    session: PixelfedSession,
    accountId: string,
    beforeId: string | null,
  ): Promise<RemotePost[]> {
    const query = new URLSearchParams({ limit: PAGE_SIZE })
    if (beforeId !== null) query.set('max_id', beforeId)
    const answer = await this.sender.sendJson<unknown>(session, {
      method: 'GET',
      path: `/api/v1/accounts/${accountId}/statuses?${query}`,
    })
    if (!Array.isArray(answer)) throw PixelfedError.notPixelfed(session.server)
    return answer.map((json) => RecentPostReader.readPost(json, session.server))
  }

  private static readPost(json: unknown, server: string): RemotePost {
    const post = RemotePost.read(json, server)
    if (post === null || post.mediaIds === null) throw PixelfedError.notPixelfed(server)
    return post
  }
}

import { ServerAddress } from '../pixelfed'
import type { TagPattern } from '../rules'
import type { PublishedPostView } from '../wire/models/published-post-view'
import type { PublishedPost } from './models/published-post'

export class HistoryBuilder {
  constructor(private readonly pattern: TagPattern) {}

  /** What was sent, whatever the group holds by now. */
  build({ post, attempt, link, publishedAt, unpostedCount }: PublishedPost): PublishedPostView {
    return {
      postId: post.id,
      name: this.pattern.getShortName(post.tagName),
      tagName: post.tagName,
      title: post.title,
      caption: attempt.caption,
      altTexts: attempt.uploads.map(({ altText }) => altText),
      username: attempt.account.username,
      server: ServerAddress.getHost(attempt.account.server),
      link,
      publishedAt,
      unpostedCount,
    }
  }
}

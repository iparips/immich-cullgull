import type { Attempt } from '../../deliveries/models/attempt'
import type { Post } from '../../groups/models/post'

/** An interface, since ESLint allows a constructor four parameters. */
export interface PublishedPost {
  readonly post: Post
  /** The one that made it. */
  readonly attempt: Attempt
  readonly link: string
  /** An ISO time. */
  readonly publishedAt: string
  /** Photos with its tag that no post has sent, and that are in no other group. */
  readonly unpostedCount: number
}

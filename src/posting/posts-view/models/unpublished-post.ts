import type { Delivery } from '../../deliveries/models/delivery'
import type { Post } from '../../groups/models/post'

export interface UnpublishedPost {
  readonly post: Post
  /** Null when it was never sent. */
  readonly delivery: Delivery | null
}

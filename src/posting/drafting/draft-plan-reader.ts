import type { AccountRepository } from '../accounts'
import type { DeliveryRepository } from '../deliveries'
import type { PostRepository } from '../groups'
import { PostChecker } from '../rules'
import type { SuggestionRepository } from '../suggestions'
import { DraftPlan } from './models/draft-plan'

export interface DraftStores {
  posts: PostRepository
  deliveries: DeliveryRepository
  suggestions: SuggestionRepository
}

/**
 * Reads what Mistral may write for a post.
 *
 * Externals:
 * - Posting database: reads
 */
export class DraftPlanReader {
  constructor(
    private readonly stores: DraftStores,
    private readonly accounts: AccountRepository,
  ) {}

  /** Null when the post is not there, is locked or has no photo, or no account gives limits. */
  read(postId: number): DraftPlan | null {
    const { posts, deliveries, suggestions } = this.stores
    const limits = this.accounts.find()?.limits
    const post = posts.findPost(postId)
    if (!limits || post === null || post.photos.length === 0) return null
    if (deliveries.isLocked(postId)) return null
    const sentPhotos = new PostChecker(limits).listSentPhotos(post)
    return new DraftPlan(post, sentPhotos, limits, suggestions.find(postId))
  }
}

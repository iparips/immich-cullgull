import type { Delivery } from '../deliveries/models/delivery'
import type { Post } from '../groups/models/post'
import { PostPhoto } from '../groups/models/post-photo'
import type { TagPattern } from '../rules'
import type { PublishedPost } from './models/published-post'
import type { UnpublishedPost } from './models/unpublished-post'

/** Which posts are groups, and which are the history. */
export class PostSorter {
  private readonly deliveries: ReadonlyMap<number, Delivery>
  private readonly publishedTags: ReadonlySet<string>

  constructor(
    /** Those in the album, and each other one that has a delivery. */
    private readonly posts: readonly Post[],
    deliveries: readonly Delivery[],
    private readonly pattern: TagPattern,
  ) {
    this.deliveries = new Map(deliveries.map((delivery) => [delivery.postId, delivery]))
    const published = posts.filter(({ id }) => this.deliveries.get(id)?.state === 'published')
    this.publishedTags = new Set(published.map(({ tagName }) => tagName))
  }

  /** By tag name. Without the tags of published posts in their photos' other tags. */
  listUnpublished(): UnpublishedPost[] {
    return this.posts
      .filter(({ tagName }) => !this.publishedTags.has(tagName))
      .map((post) => ({ post, delivery: this.deliveries.get(post.id) ?? null }))
      .filter((unpublished) => PostSorter.isShown(unpublished))
      .map(({ post, delivery }) => ({ post: this.dropPublishedTags(post), delivery }))
      .sort((a, b) => a.post.tagName.localeCompare(b.post.tagName))
  }

  /** Newest first. */
  listPublished(): PublishedPost[] {
    const takenIds = new Set([...this.listSentIds(), ...this.listGroupedIds()])
    return this.posts
      .flatMap((post) => this.findPublished(post, takenIds))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  }

  /** One that is on its way, or may be, stays within reach when the album holds nothing of it. */
  private static isShown({ post, delivery }: UnpublishedPost): boolean {
    const isOnItsWay = delivery !== null && delivery.state !== 'failed'
    return isOnItsWay || post.photos.length > 0 || post.videoCount > 0
  }

  private dropPublishedTags(post: Post): Post {
    const photos = post.photos.map(({ found, altText }) => {
      const otherTags = found.otherTags.filter((tag) => !this.isOfPublished(tag))
      return new PostPhoto({ ...found, otherTags }, altText)
    })
    return { ...post, photos }
  }

  /** Whether it is a published post's tag, or one below it. */
  private isOfPublished(tagName: string): boolean {
    return this.publishedTags.has(this.pattern.findGroupTag(tagName) ?? tagName)
  }

  /** One, or none for a post not published. */
  private findPublished(post: Post, takenIds: ReadonlySet<string>): PublishedPost[] {
    const { published = null, attempts = [] } = this.deliveries.get(post.id) ?? {}
    if (published === null) return []
    const { link, at: publishedAt, attemptId } = published
    const unposted = post.photos.filter(({ found }) => !takenIds.has(found.assetId))
    return attempts
      .filter(({ id }) => id === attemptId)
      .map((attempt) => ({ post, attempt, link, publishedAt, unpostedCount: unposted.length }))
  }

  /** The photos that the attempts which made a post uploaded. */
  private listSentIds(): string[] {
    return [...this.deliveries.values()].flatMap(({ attempts, published }) =>
      attempts
        .filter(({ id }) => id === published?.attemptId)
        .flatMap(({ uploads }) => uploads.map(({ assetId }) => assetId)),
    )
  }

  private listGroupedIds(): string[] {
    return this.listUnpublished().flatMap(({ post }) =>
      post.photos.map(({ found }) => found.assetId),
    )
  }
}

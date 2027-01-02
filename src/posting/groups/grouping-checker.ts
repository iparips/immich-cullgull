import type { DeliveryRepository } from '../deliveries'
import { PostingRefusal } from '../models/posting-refusal'
import type { TagPattern } from '../rules'
import type { LoosePhotoReader } from './loose-photo-reader'
import type { Post } from './models/post'
import type { PostRepository } from './post-repository'

const SLUG_TAKEN = 'This slug is taken by a post that can no longer be changed. Type another.'

/**
 * Checks a change against what the last read saved. Each method throws PostingRefusal.
 *
 * Externals:
 * - Posting database: reads
 */
export class GroupingChecker {
  constructor(
    private readonly posts: PostRepository,
    private readonly loosePhotos: LoosePhotoReader,
    private readonly pattern: TagPattern,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /** Returns the full name of the tag to make. */
  checkNewGroup(slug: string, assetIds: readonly string[]): string {
    const tagName = this.pattern.buildTagName(slug)
    if (!this.pattern.fits(tagName)) {
      throw new PostingRefusal(`A slug looks like ${this.pattern.exampleSlug}.`)
    }
    const earlier = this.posts.findPostByTag(tagName)
    if (earlier && this.deliveries.isLocked(earlier.id)) throw new PostingRefusal(SLUG_TAKEN)
    if (this.posts.listPosts().some((post) => post.tagName === tagName)) {
      throw new PostingRefusal(`A group has the tag ${tagName} already. Reload the page to see it.`)
    }
    this.checkUngrouped(assetIds)
    return tagName
  }

  /** Returns the listed post to add them to. */
  checkAdding(postId: number, assetIds: readonly string[]): Post {
    const post = this.findOpen(postId)
    this.checkUngrouped(assetIds)
    return post
  }

  /** Returns the listed post that holds them all. */
  checkTakingOut(postId: number, assetIds: readonly string[]): Post {
    const post = this.findOpen(postId)
    const heldIds = new Set(post.photos.map(({ found }) => found.assetId))
    if (!assetIds.every((id) => heldIds.has(id))) throw PostingRefusal.notHere()
    return post
  }

  /** Returns the post, which need not be listed. */
  checkUndo(postId: number): Post {
    this.refuseClosed(postId)
    const post = this.posts.findPost(postId)
    if (post === null) throw PostingRefusal.notHere()
    return post
  }

  private findOpen(postId: number): Post {
    this.refuseClosed(postId)
    const post = this.posts.listPosts().find(({ id }) => id === postId)
    if (!post) throw PostingRefusal.notHere()
    return post
  }

  private refuseClosed(postId: number): void {
    if (this.deliveries.isLocked(postId)) throw PostingRefusal.locked()
  }

  /** A published photo may go in another group too. */
  private checkUngrouped(assetIds: readonly string[]): void {
    const published = this.loosePhotos.listPublished().map(({ photo }) => photo)
    const ungrouped = [...this.loosePhotos.listPhotos(), ...published]
    const ungroupedIds = new Set(ungrouped.map(({ id }) => id))
    if (!assetIds.every((id) => ungroupedIds.has(id))) throw PostingRefusal.notHere()
  }
}

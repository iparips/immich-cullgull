import { PostingRefusal } from '../models/posting-refusal'
import type { TagPattern } from '../rules'
import type { LoosePhotoReader } from './loose-photo-reader'
import type { Post } from './models/post'
import type { PostRepository } from './post-repository'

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
  ) {}

  /** Returns the full name of the tag to make. */
  checkNewGroup(slug: string, assetIds: readonly string[]): string {
    const tagName = this.pattern.buildTagName(slug)
    if (!this.pattern.fits(tagName)) {
      throw new PostingRefusal(`A slug looks like ${this.pattern.exampleSlug}.`)
    }
    if (this.posts.listPosts().some((post) => post.tagName === tagName)) {
      throw new PostingRefusal(`A group has the tag ${tagName} already. Reload the page to see it.`)
    }
    this.checkLoose(assetIds)
    return tagName
  }

  /** Returns the listed post to add them to. */
  checkAdding(postId: number, assetIds: readonly string[]): Post {
    const post = this.findListed(postId)
    this.checkLoose(assetIds)
    return post
  }

  /** Returns the listed post that holds them all. */
  checkTakingOut(postId: number, assetIds: readonly string[]): Post {
    const post = this.findListed(postId)
    const heldIds = new Set(post.photos.map(({ found }) => found.assetId))
    if (!assetIds.every((id) => heldIds.has(id))) throw PostingRefusal.notHere()
    return post
  }

  private findListed(postId: number): Post {
    const post = this.posts.listPosts().find(({ id }) => id === postId)
    if (!post) throw PostingRefusal.notHere()
    return post
  }

  private checkLoose(assetIds: readonly string[]): void {
    const looseIds = new Set(this.loosePhotos.listPhotos().map(({ id }) => id))
    if (!assetIds.every((id) => looseIds.has(id))) throw PostingRefusal.notHere()
  }
}

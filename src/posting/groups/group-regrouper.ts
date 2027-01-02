import { TagChange } from '../../shared/immich/models/tag-change'
import { type DeliveryRepository, PublishedUploads } from '../deliveries'
import type { GroupTagger } from '../immich'
import type { PostRepository } from './post-repository'

interface OldTag {
  tagName: string
  /** Of the photos with it that its post did not hold. */
  assetIds: readonly string[]
}

/**
 * Puts a group's tag on photos, and takes the tags of published groups off.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Posting database: reads
 */
export class GroupRegrouper {
  constructor(
    private readonly tagger: GroupTagger,
    private readonly posts: PostRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /** What changed is the new tag's alone, for "Undo" to send back. What Immich refused is of both. */
  async regroup(tagName: string, assetIds: readonly string[]): Promise<TagChange> {
    const change = await this.tagger.tag(tagName, assetIds)
    const refusedIds = new Set(change.refusals.map(({ photoId }) => photoId))
    const taggedIds = assetIds.filter((id) => !refusedIds.has(id))
    const untagged = await this.takeOldTagsOff(this.findOldTags(taggedIds))
    const { refusals } = TagChange.merge([change, ...untagged])
    return new TagChange(change.changedIds, refusals)
  }

  /** One after the other, so that a failure stops the rest. */
  private takeOldTagsOff(oldTags: readonly OldTag[]): Promise<readonly TagChange[]> {
    return oldTags.reduce<Promise<readonly TagChange[]>>(
      async (earlier, { tagName, assetIds }) => [
        ...(await earlier),
        await this.tagger.untagWithTagsBelow(tagName, assetIds),
      ],
      Promise.resolve([]),
    )
  }

  /** By what the last read saved. A photo its post did hold keeps the tag. */
  private findOldTags(assetIds: readonly string[]): OldTag[] {
    const uploads = new PublishedUploads(this.deliveries.listDeliveries())
    return this.posts
      .listPosts()
      .filter(({ id }) => uploads.isPublished(id))
      .map(({ id, tagName, photos }) => {
        const taggedIds = new Set(photos.map(({ found }) => found.assetId))
        const isLeftOver = (assetId: string) =>
          taggedIds.has(assetId) && !uploads.isHeldBy(id, assetId)
        return { tagName, assetIds: assetIds.filter(isLeftOver) }
      })
      .filter((old) => old.assetIds.length > 0)
  }
}

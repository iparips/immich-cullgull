import type { PhotoTagger } from '../../shared/immich'
import { TagChange } from '../../shared/immich/models/tag-change'
import type { PostTag } from './models/post-tag'
import type { PostTagReader } from './post-tag-reader'

/**
 * Changes the tags of groups, each known by its full name, since an ID goes stale.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class GroupTagger {
  constructor(
    private readonly tagReader: PostTagReader,
    private readonly photoTagger: PhotoTagger,
  ) {}

  /** Makes the tag when there is none. */
  async tag(tagName: string, assetIds: readonly string[]): Promise<TagChange> {
    return this.photoTagger.tagPhotos(await this.photoTagger.createTag(tagName), assetIds)
  }

  /** That tag alone. Nothing changes when Immich no longer has it. */
  async untag(tagName: string, assetIds: readonly string[]): Promise<TagChange> {
    const tags = await this.tagReader.readTags()
    return this.untagEach(
      tags.filter(({ name }) => name === tagName),
      assetIds,
    )
  }

  /** That tag and every one below it, one after the other. */
  async untagWithTagsBelow(tagName: string, assetIds: readonly string[]): Promise<TagChange> {
    const tags = await this.tagReader.readTags()
    return this.untagEach(
      tags.filter(({ name }) => name === tagName || name.startsWith(`${tagName}/`)),
      assetIds,
    )
  }

  private async untagEach(
    tags: readonly PostTag[],
    assetIds: readonly string[],
  ): Promise<TagChange> {
    const changes = await tags.reduce<Promise<readonly TagChange[]>>(
      async (earlier, { id }) => [
        ...(await earlier),
        await this.photoTagger.untagPhotos(id, assetIds),
      ],
      Promise.resolve([]),
    )
    return TagChange.merge(changes)
  }
}

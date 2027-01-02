import type { AssetSearcher } from './asset-searcher'
import { ImmichError } from './immich-error'
import type { ImmichRequestSender } from './immich-request-sender'
import type { TagChange } from './models/tag-change'
import { PhotoTagger } from './photo-tagger'
import { ScopeFilter } from './scope-filter'

interface Tag {
  id: string
  value: string
}

/**
 * Reads, adds and removes photos marked with one tag in Immich. Its ID goes stale, so it is looked
 * up on every call.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class TagRepository {
  private readonly tagger: PhotoTagger

  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
    private readonly tagName: string,
  ) {
    this.tagger = new PhotoTagger(sender)
  }

  async readTaggedIds(albumId: string): Promise<string[]> {
    const tag = await this.findTag()
    if (!tag) return []
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      tagIds: { any: [tag.id] },
    })
    return photos.map(({ id }) => id)
  }

  async tag(photoIds: string[]): Promise<void> {
    const tagId = await this.tagger.createTag(this.tagName)
    this.throwWhenRefused(await this.tagger.tagPhotos(tagId, photoIds))
  }

  async untag(photoIds: string[]): Promise<void> {
    const tag = await this.findTag()
    if (tag) this.throwWhenRefused(await this.tagger.untagPhotos(tag.id, photoIds))
  }

  private async findTag(): Promise<Tag | undefined> {
    const tags = await this.sender.sendJson<Tag[]>('GET', '/api/tags')
    return tags.find(({ value }) => value === this.tagName)
  }

  private throwWhenRefused({ refusals: [refused] }: TagChange): void {
    if (!refused) return
    throw new ImmichError(
      `Immich could not change the tag "${this.tagName}": ${refused.reason}`,
      null,
    )
  }
}

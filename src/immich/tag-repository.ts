import type { AssetSearcher } from './asset-searcher'
import { ImmichError } from './immich-error'
import type { ImmichRequestSender } from './immich-request-sender'
import { ScopeFilter } from './scope-filter'

interface Tag {
  id: string
  value: string
}

interface TaggedAsset {
  id: string
  success: boolean
  error?: string
}

/** Photos marked with one tag in Immich. Its ID goes stale, so it is looked up on every call. */
export class TagRepository {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
    private readonly tagName: string,
  ) {}

  async readTaggedIds(albumId: string): Promise<string[]> {
    const tag = await this.findTag()
    if (!tag) return []
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      tagIds: { any: [tag.id] },
    })
    return photos.map(({ id }) => id)
  }

  async tag(photoId: string): Promise<void> {
    const [tag] = await this.sender.sendJson<Tag[]>('PUT', '/api/tags', { tags: [this.tagName] })
    await this.changeTaggedPhoto('PUT', tag, photoId, 'duplicate')
  }

  async untag(photoId: string): Promise<void> {
    const tag = await this.findTag()
    if (tag) await this.changeTaggedPhoto('DELETE', tag, photoId, 'not_found')
  }

  private async findTag(): Promise<Tag | undefined> {
    const tags = await this.sender.sendJson<Tag[]>('GET', '/api/tags')
    return tags.find(({ value }) => value === this.tagName)
  }

  /** Immich answers 200 even when it refuses the photo, so the answer's body decides. */
  private async changeTaggedPhoto(
    method: 'PUT' | 'DELETE',
    tag: Tag,
    photoId: string,
    alreadyDone: string,
  ): Promise<void> {
    const path = `/api/tags/${tag.id}/assets`
    const [answer] = await this.sender.sendJson<TaggedAsset[]>(method, path, { ids: [photoId] })
    if (answer.success || answer.error === alreadyDone) return
    throw new ImmichError(
      `Immich could not change the tag "${this.tagName}": ${answer.error}`,
      null,
    )
  }
}

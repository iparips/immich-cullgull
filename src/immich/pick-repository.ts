import type { AssetSearcher } from './asset-searcher'
import { ImmichError } from './immich-error'
import type { ImmichRequestSender } from './immich-request-sender'

const PICK_TAG = 'pick'

interface Tag {
  id: string
  value: string
}

interface TaggedAsset {
  id: string
  success: boolean
  error?: string
}

/** Picks are held in Immich, as a tag. Its ID goes stale, so it is looked up on every call. */
export class PickRepository {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
  ) {}

  async readPickedIds(albumId: string): Promise<string[]> {
    const tag = await this.findPickTag()
    if (!tag) return []
    const photos = await this.searcher.findPhotos({
      albumIds: { any: [albumId] },
      tagIds: { any: [tag.id] },
    })
    return photos.map(({ id }) => id)
  }

  async pick(photoId: string): Promise<void> {
    const [tag] = await this.sender.sendJson<Tag[]>('PUT', '/api/tags', { tags: [PICK_TAG] })
    await this.changeTaggedPhoto('PUT', tag, photoId, 'duplicate')
  }

  async unpick(photoId: string): Promise<void> {
    const tag = await this.findPickTag()
    if (tag) await this.changeTaggedPhoto('DELETE', tag, photoId, 'not_found')
  }

  private async findPickTag(): Promise<Tag | undefined> {
    const tags = await this.sender.sendJson<Tag[]>('GET', '/api/tags')
    return tags.find(({ value }) => value === PICK_TAG)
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
    throw new ImmichError(`Immich could not change the pick: ${answer.error}`, null)
  }
}

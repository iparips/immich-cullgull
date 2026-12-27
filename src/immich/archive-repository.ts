import type { AssetSearcher } from './asset-searcher'
import type { ImmichRequestSender } from './immich-request-sender'
import { ScopeFilter } from './scope-filter'

/** Photos in Immich's archive, which its timeline leaves out and its albums still show. */
export class ArchiveRepository {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
  ) {}

  async readArchivedIds(albumId: string): Promise<string[]> {
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      visibility: { eq: 'archive' },
    })
    return photos.map(({ id }) => id)
  }

  async archive(photoId: string): Promise<void> {
    await this.sender.sendJson('PATCH', `/api/assets/${photoId}`, { visibility: 'archive' })
  }

  /** Leaves a photo that is not archived alone, since it may be hidden or locked instead. */
  async unarchive(photoId: string): Promise<void> {
    const path = `/api/assets/${photoId}`
    const { visibility } = await this.sender.sendJson<{ visibility: string }>('GET', path)
    if (visibility === 'archive')
      await this.sender.sendJson('PATCH', path, { visibility: 'timeline' })
  }
}

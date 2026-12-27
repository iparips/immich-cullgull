import type { AssetSearcher } from './asset-searcher'
import type { ImmichRequestSender } from './immich-request-sender'
import { ScopeFilter } from './scope-filter'

/** Photos in Immich's archive, which its albums still show and this page does not. */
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

  async archive(photoIds: string[]): Promise<void> {
    await this.setVisibility(photoIds, 'archive')
  }

  async unarchive(photoIds: string[]): Promise<void> {
    await this.setVisibility(photoIds, 'timeline')
  }

  /** Immich changes every photo or none. */
  private async setVisibility(photoIds: string[], visibility: 'archive' | 'timeline') {
    await this.sender.sendJson('PATCH', '/api/assets', { ids: photoIds, visibility })
  }
}

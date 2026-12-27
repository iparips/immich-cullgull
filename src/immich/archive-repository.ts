import type { AssetSearcher } from './asset-searcher'
import { ScopeFilter } from './scope-filter'

/** Photos in Immich's archive, which its albums still show and this page does not. */
export class ArchiveRepository {
  constructor(private readonly searcher: AssetSearcher) {}

  async readArchivedIds(albumId: string): Promise<string[]> {
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      visibility: { eq: 'archive' },
    })
    return photos.map(({ id }) => id)
  }
}

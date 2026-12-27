import type { AssetSearcher } from './asset-searcher'
import type { ImmichRequestSender } from './immich-request-sender'
import { ScopeFilter } from './scope-filter'

export class FavouriteRepository {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
  ) {}

  async readFavouriteIds(albumId: string): Promise<string[]> {
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      isFavorite: { eq: true },
    })
    return photos.map(({ id }) => id)
  }

  async isFavourite(photoId: string): Promise<boolean> {
    const path = `/api/assets/${photoId}`
    const { isFavorite } = await this.sender.sendJson<{ isFavorite: boolean }>('GET', path)
    return isFavorite
  }

  async setFavourite(photoId: string, isFavourite: boolean): Promise<void> {
    const body = { ids: [photoId], isFavorite: isFavourite }
    await this.sender.sendJson('PATCH', '/api/assets', body)
  }
}

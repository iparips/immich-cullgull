import type { FavouriteRepository } from '../immich'
import type { PhotoIdRepository } from '../photo-ids'

/**
 * Immich's favourites, which count as picked but for those the user unpicked. These are remembered
 * on this computer, since unpicking leaves the favourite itself alone.
 */
export class FavouritePickRepository {
  constructor(
    private readonly favouriteRepository: FavouriteRepository,
    private readonly unpickedFavourites: PhotoIdRepository,
  ) {}

  async readPickedIds(albumId: string): Promise<string[]> {
    const [favouriteIds, unpickedIds] = await Promise.all([
      this.favouriteRepository.readFavouriteIds(albumId),
      this.unpickedFavourites.readAll(),
    ])
    return favouriteIds.filter((id) => !unpickedIds.has(id))
  }

  /** Does nothing to a photo that is not a favourite. */
  async unpick(photoId: string): Promise<void> {
    if (await this.favouriteRepository.isFavourite(photoId)) {
      await this.unpickedFavourites.add([photoId])
    }
  }
}

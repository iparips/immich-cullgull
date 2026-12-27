import type { FavouriteReader, PickRepository } from '../immich'
import type { PhotoIdRepository } from '../photo-ids'

/**
 * The photos to keep: those tagged in Immich, and its favourites. A favourite the user unpicked is
 * remembered on this computer, since unpicking never changes the favourite itself.
 */
export class KeeperRepository {
  constructor(
    private readonly pickRepository: PickRepository,
    private readonly favouriteReader: FavouriteReader,
    private readonly unpickedFavourites: PhotoIdRepository,
  ) {}

  async readPickedIds(albumId: string): Promise<string[]> {
    const [taggedIds, favouriteIds, unpickedIds] = await Promise.all([
      this.pickRepository.readPickedIds(albumId),
      this.favouriteReader.readFavouriteIds(albumId),
      this.unpickedFavourites.readAll(),
    ])
    return [...new Set([...taggedIds, ...favouriteIds.filter((id) => !unpickedIds.has(id))])]
  }

  /** The tag alone is enough, since it counts whether or not the photo was unpicked before. */
  pick(photoId: string): Promise<void> {
    return this.pickRepository.pick(photoId)
  }

  async unpick(photoId: string): Promise<void> {
    await this.pickRepository.unpick(photoId)
    if (await this.favouriteReader.isFavourite(photoId)) {
      await this.unpickedFavourites.add([photoId])
    }
  }
}

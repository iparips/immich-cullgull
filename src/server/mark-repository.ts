import type { FavouriteReader, TagRepository } from '../immich'
import type { PhotoIdRepository } from '../photo-ids'
import type { PhotoMark } from '../wire/models/photo-mark'

interface AlbumMarks {
  pickedIds: string[]
  culledIds: string[]
}

/**
 * Picks and culls, each a tag in Immich. Its favourites are picked too, but for those the user
 * unpicked, which are remembered on this computer since the favourite itself never changes.
 */
export class MarkRepository {
  constructor(
    private readonly pickTag: TagRepository,
    private readonly cullTag: TagRepository,
    private readonly favouriteReader: FavouriteReader,
    private readonly unpickedFavourites: PhotoIdRepository,
  ) {}

  /** A photo that is somehow both counts as picked, since a culled one can be trashed. */
  async readMarks(albumId: string): Promise<AlbumMarks> {
    const [taggedIds, culledIds, favouriteIds, unpickedIds] = await Promise.all([
      this.pickTag.readTaggedIds(albumId),
      this.cullTag.readTaggedIds(albumId),
      this.favouriteReader.readFavouriteIds(albumId),
      this.unpickedFavourites.readAll(),
    ])
    const pickedFavouriteIds = favouriteIds.filter((id) => !unpickedIds.has(id))
    const pickedIds = new Set([...taggedIds, ...pickedFavouriteIds])
    return { pickedIds: [...pickedIds], culledIds: culledIds.filter((id) => !pickedIds.has(id)) }
  }

  /** Adds a tag before removing the other, so that failing half-way leaves the photo picked. */
  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    if (mark === 'picked') await this.pickTag.tag(photoId)
    if (mark === 'culled') await this.cullTag.tag(photoId)
    if (mark !== 'picked') await this.unpick(photoId)
    if (mark !== 'culled') await this.cullTag.untag(photoId)
  }

  private async unpick(photoId: string): Promise<void> {
    await this.pickTag.untag(photoId)
    if (await this.favouriteReader.isFavourite(photoId)) {
      await this.unpickedFavourites.add([photoId])
    }
  }
}

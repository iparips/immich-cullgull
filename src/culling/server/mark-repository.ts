import type { TagRepository } from '../../shared/immich'
import type { PhotoMark } from '../wire/models/photo-mark'
import type { FavouritePickRepository } from './favourite-pick-repository'

interface AlbumMarks {
  pickedIds: string[]
  culledIds: string[]
}

/**
 * Reads and changes picks and culls, each a tag in Immich. Its favourites are picked too.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class MarkRepository {
  constructor(
    private readonly pickTag: TagRepository,
    private readonly cullTag: TagRepository,
    private readonly favouritePicks: FavouritePickRepository,
  ) {}

  /** Gives each photo one mark. One that somehow has both tags is picked, since a culled one can be trashed. */
  async readMarks(albumId: string): Promise<AlbumMarks> {
    const [taggedIds, culledIds, favouriteIds] = await Promise.all([
      this.pickTag.readTaggedIds(albumId),
      this.cullTag.readTaggedIds(albumId),
      this.favouritePicks.readPickedIds(albumId),
    ])
    const picked = new Set([...taggedIds, ...favouriteIds])
    return {
      pickedIds: [...picked],
      culledIds: culledIds.filter((id) => !picked.has(id)),
    }
  }

  /**
   * Adds a mark before removing the others, so that failing half-way never leaves a photo to be
   * trashed that was not culled.
   */
  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    if (mark === 'picked') await this.pickTag.tag([photoId])
    if (mark === 'culled') await this.cullTag.tag([photoId])
    if (mark !== 'picked') await this.unpick(photoId)
    if (mark !== 'culled') await this.cullTag.untag([photoId])
  }

  /** For photos now in the archive. A pick stays. */
  async removeCulls(photoIds: string[]): Promise<void> {
    await this.cullTag.untag(photoIds)
  }

  /** Puts back what removeCulls took off. */
  async restoreCulls(photoIds: string[]): Promise<void> {
    await this.cullTag.tag(photoIds)
  }

  private async unpick(photoId: string): Promise<void> {
    await this.pickTag.untag([photoId])
    await this.favouritePicks.unpick(photoId)
  }
}

import type { TagRepository } from '../immich'
import type { PhotoMark } from '../wire/models/photo-mark'
import type { FavouritePickRepository } from './favourite-pick-repository'

interface AlbumMarks {
  pickedIds: string[]
  culledIds: string[]
  toArchiveIds: string[]
}

/** Picks, culls and marks to archive, each a tag in Immich. Its favourites are picked too. */
export class MarkRepository {
  constructor(
    private readonly pickTag: TagRepository,
    private readonly cullTag: TagRepository,
    private readonly favouritePicks: FavouritePickRepository,
    private readonly toArchiveTag: TagRepository,
  ) {}

  /**
   * Gives each photo one mark. One that somehow has several tags keeps the safest: picked, then
   * to archive, then culled, since a culled one can be trashed.
   */
  async readMarks(albumId: string): Promise<AlbumMarks> {
    const [taggedIds, culledIds, favouriteIds, markedIds] = await Promise.all([
      this.pickTag.readTaggedIds(albumId),
      this.cullTag.readTaggedIds(albumId),
      this.favouritePicks.readPickedIds(albumId),
      this.toArchiveTag.readTaggedIds(albumId),
    ])
    const picked = new Set([...taggedIds, ...favouriteIds])
    const toArchive = new Set(markedIds.filter((id) => !picked.has(id)))
    return {
      pickedIds: [...picked],
      culledIds: culledIds.filter((id) => !picked.has(id) && !toArchive.has(id)),
      toArchiveIds: [...toArchive],
    }
  }

  /**
   * Adds a mark before removing the others, so that failing half-way never leaves a photo to be
   * trashed that was not culled.
   */
  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    if (mark === 'picked') await this.pickTag.tag([photoId])
    if (mark === 'culled') await this.cullTag.tag([photoId])
    if (mark === 'to-archive') await this.toArchiveTag.tag([photoId])
    if (mark !== 'picked') await this.unpick(photoId)
    if (mark !== 'culled') await this.cullTag.untag([photoId])
    if (mark !== 'to-archive') await this.toArchiveTag.untag([photoId])
  }

  /** Takes the cull or mark to archive off photos now in the archive. A pick stays. */
  async removeArchivedMarks(photoIds: string[]): Promise<void> {
    await this.cullTag.untag(photoIds)
    await this.toArchiveTag.untag(photoIds)
  }

  /** Puts back a mark that removeArchivedMarks took off. */
  async restoreMark(photoIds: string[], mark: 'culled' | 'to-archive'): Promise<void> {
    await (mark === 'culled' ? this.cullTag : this.toArchiveTag).tag(photoIds)
  }

  private async unpick(photoId: string): Promise<void> {
    await this.pickTag.untag([photoId])
    await this.favouritePicks.unpick(photoId)
  }
}

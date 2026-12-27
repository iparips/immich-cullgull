import type { ArchiveRepository, TagRepository } from '../immich'
import type { PhotoMark } from '../wire/models/photo-mark'
import type { FavouritePickRepository } from './favourite-pick-repository'

interface AlbumMarks {
  pickedIds: string[]
  culledIds: string[]
  archivedIds: string[]
}

/** Picks and culls, each a tag in Immich, and its archive. Its favourites are picked too. */
export class MarkRepository {
  constructor(
    private readonly pickTag: TagRepository,
    private readonly cullTag: TagRepository,
    private readonly favouritePicks: FavouritePickRepository,
    private readonly archiveRepository: ArchiveRepository,
  ) {}

  /**
   * Gives each photo one mark. An archived photo is only that, whatever its tags, and one that is
   * somehow both picked and culled counts as picked, since a culled one can be trashed.
   */
  async readMarks(albumId: string): Promise<AlbumMarks> {
    const [taggedIds, culledIds, favouriteIds, archivedIds] = await Promise.all([
      this.pickTag.readTaggedIds(albumId),
      this.cullTag.readTaggedIds(albumId),
      this.favouritePicks.readPickedIds(albumId),
      this.archiveRepository.readArchivedIds(albumId),
    ])
    const archived = new Set(archivedIds)
    const picked = new Set([...taggedIds, ...favouriteIds].filter((id) => !archived.has(id)))
    return {
      pickedIds: [...picked],
      culledIds: culledIds.filter((id) => !picked.has(id) && !archived.has(id)),
      archivedIds,
    }
  }

  /**
   * Adds a mark before removing the others, so that failing half-way never leaves a photo to be
   * trashed that was not culled. Archiving keeps the pick, which shows again if Immich unarchives.
   */
  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    if (mark === 'picked') await this.pickTag.tag(photoId)
    if (mark === 'culled') await this.cullTag.tag(photoId)
    if (mark === 'archived') await this.archiveRepository.archive(photoId)
    if (mark === 'culled' || mark === 'none') await this.unpick(photoId)
    if (mark !== 'culled') await this.cullTag.untag(photoId)
    if (mark !== 'archived') await this.archiveRepository.unarchive(photoId)
  }

  private async unpick(photoId: string): Promise<void> {
    await this.pickTag.untag(photoId)
    await this.favouritePicks.unpick(photoId)
  }
}

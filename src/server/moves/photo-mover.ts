import type { ArchiveRepository } from '../../immich'
import type { MoveOutcome } from '../../wire/models/move-outcome'
import type { MarksRequest } from '../../wire/models/move-requests'
import type { MarkRepository } from '../mark-repository'
import { MoveRefusal } from './move-refusal'
import { MovedPhotos } from './moved-photos'
import type { PhotoArchiver } from './photo-archiver'
import type { PhotoTrasher } from './photo-trasher'

/** Reads the marks again before moving photos, since they can change after the page loaded. */
export class PhotoMover {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly archiveRepository: ArchiveRepository,
    private readonly photoArchiver: PhotoArchiver,
  ) {}

  /**
   * Throws MoveRefusal, having moved nothing, when moving would not be safe. Archives first, since
   * that needs a permission the API key may lack, and trashes nothing when it fails.
   */
  async applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {
    const { trashIds, archiveIds } = await this.findMovable(albumId, request)
    if (trashIds.length > 0) await this.photoTrasher.refuseWhenTrashIsOff()
    const archived = await this.photoArchiver.archive(albumId, archiveIds)
    const trashed =
      archived.failure === null
        ? await this.trashAfterArchiving(albumId, trashIds)
        : new MovedPhotos([], archived.failure)
    const keptIds = PhotoMover.findKept(
      [...request.trashIds, ...request.archiveIds],
      [...archived.movedIds, ...trashed.movedIds],
    )
    const { failure } = trashed
    return { trashedIds: trashed.movedIds, archivedIds: archived.movedIds, keptIds, failure }
  }

  /** Needs no marks read, since each photo was chosen by hand. */
  async archive(albumId: string, photoIds: string[]): Promise<MoveOutcome> {
    const { movedIds, failure } = await this.photoArchiver.archive(albumId, photoIds)
    const keptIds = PhotoMover.findKept(photoIds, movedIds)
    return { trashedIds: [], archivedIds: movedIds, keptIds, failure }
  }

  /** Never throws, since the page could not undo an archive it was not told about. */
  private async trashAfterArchiving(albumId: string, photoIds: string[]): Promise<MovedPhotos> {
    try {
      return await this.photoTrasher.trash(albumId, photoIds)
    } catch (error) {
      return new MovedPhotos([], (error as Error).message)
    }
  }

  /** The photos asked for on which the page and Immich still agree. */
  private async findMovable(
    albumId: string,
    { trashIds, archiveIds, keeperIds }: MarksRequest,
  ): Promise<Pick<MarksRequest, 'trashIds' | 'archiveIds'>> {
    const hasKeepers = keeperIds.length > 0
    const [{ pickedIds, culledIds, toArchiveIds }, archivedIds] = await Promise.all([
      this.markRepository.readMarks(albumId),
      hasKeepers ? this.archiveRepository.readArchivedIds(albumId) : [],
    ])
    if (hasKeepers) PhotoMover.refuseWhenNoneIsPicked(keeperIds, pickedIds)
    const culled = new Set(culledIds)
    const toArchive = new Set(toArchiveIds)
    const spared = new Set([...pickedIds, ...toArchiveIds, ...archivedIds])
    return {
      trashIds: trashIds.filter((id) => (hasKeepers ? !spared.has(id) : culled.has(id))),
      archiveIds: archiveIds.filter((id) => toArchive.has(id)),
    }
  }

  private static findKept(askedIds: string[], movedIds: string[]): string[] {
    const moved = new Set(movedIds)
    return askedIds.filter((id) => !moved.has(id))
  }

  private static refuseWhenNoneIsPicked(keeperIds: string[], pickedIds: string[]): void {
    if (keeperIds.some((id) => pickedIds.includes(id))) return
    throw new MoveRefusal('Nothing was moved: none of the picks is still picked in Immich.')
  }
}

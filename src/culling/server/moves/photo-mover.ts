import type { ArchiveRepository } from '../../immich'
import type { MoveOutcome } from '../../wire/models/move-outcome'
import type { MarksRequest } from '../../wire/models/move-requests'
import type { MarkRepository } from '../mark-repository'
import { MoveRefusal } from './move-refusal'
import type { PhotoArchiver } from './photo-archiver'
import type { PhotoTrasher } from './photo-trasher'

/**
 * Trashes or archives the photos the page asks for. Reads the marks again before trashing, since
 * they can change after the page loaded.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads
 */
export class PhotoMover {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly archiveRepository: ArchiveRepository,
    private readonly photoArchiver: PhotoArchiver,
  ) {}

  /** Throws MoveRefusal, having trashed nothing, when trashing would not be safe. */
  async applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {
    const trashIds = await this.findTrashable(albumId, request)
    const { movedIds, failure } = await this.photoTrasher.trash(albumId, trashIds)
    const keptIds = PhotoMover.findKept(request.trashIds, movedIds)
    return { trashedIds: movedIds, archivedIds: [], keptIds, failure }
  }

  /** Needs no marks read, since each photo was chosen by hand. */
  async archive(albumId: string, photoIds: string[]): Promise<MoveOutcome> {
    const { movedIds, failure } = await this.photoArchiver.archive(albumId, photoIds)
    const keptIds = PhotoMover.findKept(photoIds, movedIds)
    return { trashedIds: [], archivedIds: movedIds, keptIds, failure }
  }

  /** The photos asked for on which the page and Immich still agree. */
  private async findTrashable(
    albumId: string,
    { trashIds, keeperIds, trashesUnpicked }: MarksRequest,
  ): Promise<string[]> {
    const [{ pickedIds, culledIds }, archivedIds] = await Promise.all([
      this.markRepository.readMarks(albumId),
      trashesUnpicked ? this.archiveRepository.readArchivedIds(albumId) : [],
    ])
    if (keeperIds.length > 0) PhotoMover.refuseWhenNoneIsPicked(keeperIds, pickedIds)
    const culled = new Set(culledIds)
    const spared = new Set([...pickedIds, ...archivedIds])
    return trashIds.filter((id) => (trashesUnpicked ? !spared.has(id) : culled.has(id)))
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

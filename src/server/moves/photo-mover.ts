import type { ArchiveRepository } from '../../immich'
import type { MoveOutcome } from '../../wire/models/move-outcome'
import type { MarksRequest } from '../../wire/models/move-requests'
import type { MarkRepository } from '../mark-repository'
import { MoveRefusal } from './move-refusal'
import type { PhotoTrasher } from './photo-trasher'

/** Reads the marks again before moving photos, since they can change after the page loaded. */
export class PhotoMover {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly archiveRepository: ArchiveRepository,
  ) {}

  /** Throws MoveRefusal, having moved nothing, when moving would not be safe. */
  async applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {
    const trashIds =
      request.keeperIds.length > 0
        ? await this.findUnpicked(albumId, request)
        : await this.findStillCulled(albumId, request.trashIds)
    const { movedIds, failure } = await this.photoTrasher.trash(albumId, trashIds)
    const moved = new Set(movedIds)
    const keptIds = request.trashIds.filter((id) => !moved.has(id))
    return { trashedIds: movedIds, archivedIds: [], keptIds, failure }
  }

  private async findUnpicked(
    albumId: string,
    { trashIds, keeperIds }: MarksRequest,
  ): Promise<string[]> {
    const [{ pickedIds, toArchiveIds }, archivedIds] = await Promise.all([
      this.markRepository.readMarks(albumId),
      this.archiveRepository.readArchivedIds(albumId),
    ])
    if (!keeperIds.some((id) => pickedIds.includes(id))) {
      throw new MoveRefusal('Nothing was moved: none of the picks is still picked in Immich.')
    }
    const kept = new Set([...pickedIds, ...toArchiveIds, ...archivedIds])
    return trashIds.filter((id) => !kept.has(id))
  }

  /** Needs no keeper, since each photo was culled by name. */
  private async findStillCulled(albumId: string, trashIds: string[]): Promise<string[]> {
    const culledIds = new Set((await this.markRepository.readMarks(albumId)).culledIds)
    return trashIds.filter((id) => culledIds.has(id))
  }
}

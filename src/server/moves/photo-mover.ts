import type { ArchiveRepository } from '../../immich'
import type { TrashOutcome } from '../../wire/models/trash-outcome'
import type { TrashRequest } from '../../wire/models/trash-request'
import type { MarkRepository } from '../mark-repository'
import type { PhotoTrasher } from './photo-trasher'
import { MoveRefusal } from './move-refusal'

/** Reads the marks again before trashing, since they can change after the page loaded. */
export class PhotoMover {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly archiveRepository: ArchiveRepository,
  ) {}

  /** Throws MoveRefusal, having trashed nothing, when trashing would not be safe. */
  async trash(albumId: string, { photoIds, keeperIds }: TrashRequest): Promise<TrashOutcome> {
    const [{ pickedIds, toArchiveIds }, archivedIds] = await Promise.all([
      this.markRepository.readMarks(albumId),
      this.archiveRepository.readArchivedIds(albumId),
    ])
    if (!keeperIds.some((id) => pickedIds.includes(id))) {
      throw new MoveRefusal('Nothing was trashed: none of the picks is still picked in Immich.')
    }
    const kept = new Set([...pickedIds, ...toArchiveIds, ...archivedIds])
    return this.photoTrasher.trash(albumId, photoIds, (id) => !kept.has(id))
  }

  /** Needs no keeper, since each photo was culled by name. */
  async trashCulled(albumId: string, photoIds: string[]): Promise<TrashOutcome> {
    const culledIds = new Set((await this.markRepository.readMarks(albumId)).culledIds)
    return this.photoTrasher.trash(albumId, photoIds, (id) => culledIds.has(id))
  }
}

import { GroupRest } from '../../../culling'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { MarksRequest } from '../../../wire/models/move-requests'
import type { CullSessionRepository } from '../cull-session-repository'
import type { GroupMover } from '../group-mover'
import type { AlbumReloader } from './album-reloader'
import { PhotoMove } from './photo-move'
import { MoveReport } from './move-report'
import type { MoveSender } from './move-sender'

export class SessionPhotoMover {
  constructor(
    private readonly moveSender: MoveSender,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
    private readonly albumReloader: AlbumReloader,
  ) {}

  async trashGroupUnpicked(): Promise<void> {
    const group = this.sessionRepository.get().state.getCurrentGroup()
    const outcome = group && (await this.sendTrashOf(group.photoIds))
    if (!outcome) return
    // Its request is waited for last, so that the group and its deleted photos go in one render.
    const movingOn = outcome.keptIds.length === 0 ? this.groupMover.moveOn() : null
    await this.showOutcome(outcome)
    await movingOn
  }

  async trashUnpicked(photoIds: readonly string[]): Promise<boolean> {
    const outcome = await this.sendTrashOf(photoIds)
    if (outcome) await this.showOutcome(outcome)
    return outcome?.keptIds.length === 0
  }

  async trashCulled(photoIds: readonly string[]): Promise<void> {
    const { culledIds } = this.sessionRepository.get().state.album
    const trashIds = photoIds.filter((id) => culledIds.has(id))
    await this.sendAndShow({ trashIds, archiveIds: [], keeperIds: [] })
  }

  async archiveMarked(photoIds: readonly string[]): Promise<void> {
    const { toArchiveIds } = this.sessionRepository.get().state.album
    const archiveIds = photoIds.filter((id) => toArchiveIds.has(id))
    await this.sendAndShow({ trashIds: [], archiveIds, keeperIds: [] })
  }

  async archivePhotos(photoIds: readonly string[]): Promise<void> {
    const outcome = await this.moveSender.archive(photoIds)
    if (outcome) await this.showOutcome(outcome)
  }

  /** Null when nothing may be trashed, or as from MoveSender.applyMarks. */
  private async sendTrashOf(photoIds: readonly string[]): Promise<MoveOutcome | null> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    return rest.canBeTrashed() ? this.moveSender.applyMarks(rest.buildTrashRequest()) : null
  }

  private async sendAndShow(request: MarksRequest): Promise<void> {
    const outcome = await this.moveSender.applyMarks(request)
    if (outcome) await this.showOutcome(outcome)
  }

  private async showOutcome(outcome: MoveOutcome): Promise<void> {
    const { photos, marks } = this.sessionRepository.get().state.album
    const report = MoveReport.describe(outcome, photos)
    const move = PhotoMove.build(outcome, marks)
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.remove([...outcome.trashedIds, ...outcome.archivedIds])),
    )
    if (move) {
      this.sessionRepository.change({ moves: [...this.sessionRepository.get().moves, move] })
    }
    if (outcome.keptIds.length > 0) await this.albumReloader.reload()
    this.sessionRepository.addToMessage(report)
  }
}

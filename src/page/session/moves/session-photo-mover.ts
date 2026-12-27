import { GroupRest } from '../../../culling'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { MarksRequest } from '../../../wire/models/move-requests'
import type { CullSessionRepository } from '../cull-session-repository'
import type { GroupMover } from '../group-mover'
import type { AlbumReloader } from './album-reloader'
import { LastMove } from './last-move'
import { MoveReport } from './move-report'
import type { MoveSender } from './move-sender'

export class SessionPhotoMover {
  constructor(
    private readonly moveSender: MoveSender,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
    private readonly albumReloader: AlbumReloader,
  ) {}

  async finishGroup(): Promise<void> {
    const { state } = this.sessionRepository.get()
    const group = state.getCurrentGroup()
    if (!group) return
    const outcome = await this.sendMarksOf(group.photoIds)
    if (outcome?.keptIds.length === 0) await this.groupMover.moveOn()
    if (outcome) await this.showOutcome(outcome)
  }

  async finishPhotos(photoIds: readonly string[]): Promise<void> {
    const outcome = await this.sendMarksOf(photoIds)
    if (outcome) await this.showOutcome(outcome)
  }

  async trashUnpicked(photoIds: readonly string[]): Promise<void> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    if (!rest.canBeTrashed()) return
    await this.sendAndShow({ ...rest.buildMarksRequest(), archiveIds: [] })
  }

  async trashCulled(): Promise<void> {
    const trashIds = [...this.sessionRepository.get().state.album.culledIds]
    await this.sendAndShow({ trashIds, archiveIds: [], keeperIds: [] })
  }

  async archiveMarked(): Promise<void> {
    const archiveIds = [...this.sessionRepository.get().state.album.toArchiveIds]
    await this.sendAndShow({ trashIds: [], archiveIds, keeperIds: [] })
  }

  async archivePhotos(photoIds: readonly string[]): Promise<void> {
    const outcome = await this.moveSender.archive(photoIds)
    if (outcome) await this.showOutcome(outcome)
  }

  private sendMarksOf(photoIds: readonly string[]): Promise<MoveOutcome | null> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    return this.moveSender.applyMarks(rest.buildMarksRequest())
  }

  private async sendAndShow(request: MarksRequest): Promise<void> {
    const outcome = await this.moveSender.applyMarks(request)
    if (outcome) await this.showOutcome(outcome)
  }

  private async showOutcome(outcome: MoveOutcome): Promise<void> {
    const { photos, marks } = this.sessionRepository.get().state.album
    const report = MoveReport.describe(outcome, photos)
    const lastMove = LastMove.build(outcome, marks)
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.remove([...outcome.trashedIds, ...outcome.archivedIds])),
    )
    if (lastMove) this.sessionRepository.change({ lastMove })
    if (outcome.keptIds.length > 0) await this.albumReloader.reload()
    this.sessionRepository.addToMessage(report)
  }
}

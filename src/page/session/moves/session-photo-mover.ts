import { GroupRest } from '../../../culling'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { CullSessionRepository } from '../cull-session-repository'
import type { GroupMover } from '../group-mover'
import type { AlbumReloader } from './album-reloader'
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
    const outcome = await this.sendRestOf(group.photoIds)
    if (outcome?.keptIds.length === 0) await this.groupMover.moveOn()
    if (outcome) await this.showOutcome(outcome)
  }

  async trashUnpicked(photoIds: readonly string[]): Promise<void> {
    const outcome = await this.sendRestOf(photoIds)
    if (outcome) await this.showOutcome(outcome)
  }

  async trashCulled(): Promise<void> {
    const trashIds = [...this.sessionRepository.get().state.album.culledIds]
    const outcome = await this.moveSender.applyMarks({ trashIds, keeperIds: [] })
    if (outcome) await this.showOutcome(outcome)
  }

  private async sendRestOf(photoIds: readonly string[]): Promise<MoveOutcome | null> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    if (!rest.canBeTrashed()) return null
    return this.moveSender.applyMarks({ trashIds: rest.photoIds, keeperIds: rest.keeperIds })
  }

  private async showOutcome(outcome: MoveOutcome): Promise<void> {
    const { photos } = this.sessionRepository.get().state.album
    const report = MoveReport.describe(outcome, photos)
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.remove(outcome.trashedIds)),
    )
    if (outcome.trashedIds.length > 0) {
      this.sessionRepository.change({ trashedIds: outcome.trashedIds })
    }
    if (outcome.keptIds.length > 0) await this.albumReloader.reload()
    this.sessionRepository.addToMessage(report)
  }
}

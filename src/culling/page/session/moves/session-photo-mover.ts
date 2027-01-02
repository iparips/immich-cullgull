import { GroupRest } from '../../../rules'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { CullSessionRepository } from '../cull-session-repository'
import type { GroupMover } from '../group-mover'
import type { AlbumReloader } from './album-reloader'
import { PhotoMove } from './photo-move'
import { MoveReport } from './move-report'
import type { MoveSender } from './move-sender'

/**
 * Trashes or archives photos of the open album, then shows what moved.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class SessionPhotoMover {
  constructor(
    private readonly moveSender: MoveSender,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
    private readonly albumReloader: AlbumReloader,
  ) {}

  async trashGroupUnpicked(groupId: string): Promise<void> {
    const group = this.sessionRepository.get().state.findGroup(groupId)
    const outcome = group && (await this.sendTrashOf(group.photoIds))
    if (!outcome) return
    // Its request is waited for last, so that the group and its deleted photos go in one render.
    // An add to an album may have reported meanwhile, so the message is kept.
    const { message } = this.sessionRepository.get()
    const movingOn = outcome.keptIds.length === 0 ? this.groupMover.moveOn(groupId, message) : null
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
    const request = { trashIds, keeperIds: [], trashesUnpicked: false }
    const outcome = await this.moveSender.applyMarks(request)
    if (outcome) await this.showOutcome(outcome)
  }

  async archivePhotos(photoIds: readonly string[]): Promise<boolean> {
    const outcome = await this.moveSender.archive(photoIds)
    if (outcome) await this.showOutcome(outcome)
    return outcome?.keptIds.length === 0
  }

  /** Null as from MoveSender.applyMarks. With no pick, all go. */
  private sendTrashOf(photoIds: readonly string[]): Promise<MoveOutcome | null> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    return this.moveSender.applyMarks(rest.buildTrashRequest())
  }

  private async showOutcome(outcome: MoveOutcome): Promise<void> {
    const { photos, marks } = this.sessionRepository.get().state.album
    const report = MoveReport.describe(outcome, photos)
    const move = PhotoMove.build(outcome, marks)
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.remove([...outcome.trashedIds, ...outcome.archivedIds])),
    )
    if (move) {
      this.sessionRepository.change({ history: this.sessionRepository.get().history.add(move) })
    }
    if (outcome.keptIds.length > 0) await this.albumReloader.reload()
    this.sessionRepository.addToMessage(report)
  }
}

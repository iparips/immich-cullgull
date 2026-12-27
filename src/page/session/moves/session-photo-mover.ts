import { GroupRest } from '../../../culling'
import type { PageApi } from '../../../page-api'
import type { TrashOutcome } from '../../../wire/models/trash-outcome'
import type { CullSessionRepository } from '../cull-session-repository'
import type { GroupMover } from '../group-mover'
import { MoveReport } from './move-report'

export class SessionPhotoMover {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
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
    const { state, isMoving } = this.sessionRepository.get()
    const photoIds = [...state.album.culledIds]
    if (isMoving || photoIds.length === 0) return
    const outcome = await this.trash(() => this.api.trashCulled(this.albumId, photoIds))
    if (outcome) await this.showOutcome(outcome)
  }

  /** Waits for unsaved marks, which reading the album again would lose. */
  async undo(): Promise<void> {
    const { trashedIds, isMoving, hasUnsavedMarks } = this.sessionRepository.get()
    if (isMoving || hasUnsavedMarks || trashedIds.length === 0) return
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      await this.api.restore(trashedIds)
      const message = MoveReport.describeRestore(trashedIds.length)
      this.sessionRepository.change({ trashedIds: [], message })
    } catch (error) {
      const message = `The photos could not all be restored. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
    await this.reloadAlbum()
  }

  private async sendRestOf(photoIds: readonly string[]): Promise<TrashOutcome | null> {
    const rest = GroupRest.build(photoIds, this.sessionRepository.get().state.album)
    if (!rest.canBeTrashed()) return null
    const request = { photoIds: rest.photoIds, keeperIds: rest.keeperIds }
    return this.trash(() => this.api.trash(this.albumId, request))
  }

  /** Null when the server refused or could not be reached, having said so. */
  private async trash(sendFn: () => Promise<TrashOutcome>): Promise<TrashOutcome | null> {
    if (this.sessionRepository.get().isMoving) return null
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      return await sendFn()
    } catch (error) {
      this.sessionRepository.addToMessage((error as Error).message)
      await this.reloadAlbum()
      return null
    } finally {
      this.sessionRepository.change({ isMoving: false })
    }
  }

  private async showOutcome(outcome: TrashOutcome): Promise<void> {
    const { photos } = this.sessionRepository.get().state.album
    const report = MoveReport.describe(outcome, photos)
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.remove(outcome.movedIds)),
    )
    if (outcome.movedIds.length > 0) {
      this.sessionRepository.change({ trashedIds: outcome.movedIds })
    }
    if (outcome.keptIds.length > 0) await this.reloadAlbum()
    this.sessionRepository.addToMessage(report)
  }

  /** Drops an ID that no longer exists in Immich, so that deleting again can work. */
  private async reloadAlbum(): Promise<void> {
    // Holds off other changes, since a pick made meanwhile would be lost to the older answer.
    this.sessionRepository.change({ isMoving: true })
    try {
      this.sessionRepository.replaceAlbum(await this.api.readAlbum(this.albumId))
    } catch {
      this.sessionRepository.addToMessage('The album could not be read again. Reload the page.')
    } finally {
      this.sessionRepository.change({ isMoving: false })
    }
  }
}

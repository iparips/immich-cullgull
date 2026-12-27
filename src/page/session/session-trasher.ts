import { GroupRest } from '../../culling'
import type { PageApi } from '../../page-api'
import type { TrashOutcome } from '../../wire/models/trash-outcome'
import type { TrashRequest } from '../../wire/models/trash-request'
import type { CullSessionRepository } from './cull-session-repository'
import type { GroupMover } from './group-mover'
import { TrashReport } from './trash-report'

export class SessionTrasher {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
  ) {}

  async trashRestOfGroup(): Promise<void> {
    const { state } = this.sessionRepository.get()
    const group = state.getCurrentGroup()
    if (!group) return
    const rest = GroupRest.buildFromGroup(group, state.album)
    if (!rest.canBeTrashed()) return
    const outcome = await this.trashRest({ photoIds: rest.photoIds, keeperIds: rest.keeperIds })
    if (outcome?.keptIds.length === 0) await this.groupMover.moveOn()
    if (outcome) await this.showOutcome(outcome)
  }

  async trashSelection(photoIds: string[]): Promise<void> {
    const { pickedIds } = this.sessionRepository.get().state.album
    const outcome = await this.trashRest({ photoIds, keeperIds: [...pickedIds] })
    if (outcome) await this.showOutcome(outcome)
  }

  async trashCulled(): Promise<void> {
    const { state, isTrashing } = this.sessionRepository.get()
    const photoIds = [...state.album.culledIds]
    if (isTrashing || photoIds.length === 0) return
    const outcome = await this.trash(() => this.api.trashCulled(this.albumId, photoIds))
    if (outcome) await this.showOutcome(outcome)
  }

  /** Waits for unsaved marks, which reading the album again would lose. */
  async undoTrash(): Promise<void> {
    const { trashedIds, isTrashing, hasUnsavedMarks } = this.sessionRepository.get()
    if (isTrashing || hasUnsavedMarks || trashedIds.length === 0) return
    this.sessionRepository.change({ isTrashing: true, message: null })
    try {
      await this.api.restore(trashedIds)
      const message = TrashReport.describeRestore(trashedIds.length)
      this.sessionRepository.change({ trashedIds: [], message })
    } catch (error) {
      const message = `The photos could not all be restored. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
    await this.reloadAlbum()
  }

  private trashRest(request: TrashRequest): Promise<TrashOutcome | null> {
    return this.trash(() => this.api.trash(this.albumId, request))
  }

  /** Null when the server refused or could not be reached, having said so. */
  private async trash(sendFn: () => Promise<TrashOutcome>): Promise<TrashOutcome | null> {
    if (this.sessionRepository.get().isTrashing) return null
    this.sessionRepository.change({ isTrashing: true, message: null })
    try {
      return await sendFn()
    } catch (error) {
      this.sessionRepository.addToMessage((error as Error).message)
      await this.reloadAlbum()
      return null
    } finally {
      this.sessionRepository.change({ isTrashing: false })
    }
  }

  private async showOutcome(outcome: TrashOutcome): Promise<void> {
    const { photos } = this.sessionRepository.get().state.album
    const report = TrashReport.describe(outcome, photos)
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
    this.sessionRepository.change({ isTrashing: true })
    try {
      this.sessionRepository.replaceAlbum(await this.api.readAlbum(this.albumId))
    } catch {
      this.sessionRepository.addToMessage('The album could not be read again. Reload the page.')
    } finally {
      this.sessionRepository.change({ isTrashing: false })
    }
  }
}

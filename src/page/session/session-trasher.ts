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
    const rest = GroupRest.buildFromGroup(group, state.album.pickedIds)
    if (!rest.canBeTrashed()) return
    const outcome = await this.trash({ photoIds: rest.photoIds, keeperIds: rest.keeperIds })
    if (outcome?.keptIds.length === 0) await this.groupMover.moveOn()
    if (outcome) await this.showOutcome(outcome)
  }

  async trashSelection(photoIds: string[]): Promise<void> {
    const { pickedIds } = this.sessionRepository.get().state.album
    const outcome = await this.trash({ photoIds, keeperIds: [...pickedIds] })
    if (outcome) await this.showOutcome(outcome)
  }

  /** Null when the server refused or could not be reached, having said so. */
  private async trash(request: TrashRequest): Promise<TrashOutcome | null> {
    if (this.sessionRepository.get().isTrashing) return null
    this.sessionRepository.change({ isTrashing: true, message: null })
    try {
      return await this.api.trash(this.albumId, request)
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

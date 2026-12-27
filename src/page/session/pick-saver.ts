import { ConcurrencyLimiter } from '../../concurrency'
import type { PageApi } from '../../page-api'
import type { CullSessionRepository } from './cull-session-repository'

/** Saves picks one at a time, so picking then unpicking a photo reaches Immich in that order. */
export class PickSaver {
  private readonly queue = new ConcurrencyLimiter(1)
  private unsavedCount = 0

  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Shows the pick at once, and undoes it when it cannot be saved. */
  async setPicked(photoId: string, isPicked: boolean): Promise<void> {
    if (this.sessionRepository.get().isTrashing) return
    this.showPick(photoId, isPicked, 1)
    try {
      await this.queue.run(() => this.api.setPicked(photoId, isPicked))
      this.countUnsaved(-1)
    } catch (error) {
      this.showPick(photoId, !isPicked, -1)
      const message = `The pick was not saved, so it is undone. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
  }

  private showPick(photoId: string, isPicked: boolean, unsavedChange: number): void {
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.setPicked(photoId, isPicked)),
    )
    this.countUnsaved(unsavedChange)
  }

  private countUnsaved(change: number): void {
    this.unsavedCount += change
    this.sessionRepository.change({ hasUnsavedPicks: this.unsavedCount > 0 })
  }
}

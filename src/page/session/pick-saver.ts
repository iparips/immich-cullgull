import { ConcurrencyLimiter } from '../../concurrency'
import type { PageApi } from '../../page-api'
import type { CullSessionRepository } from './cull-session-repository'

/** Saves picks one at a time, so picking then unpicking a photo reaches Immich in that order. */
export class PickSaver {
  private readonly queue = new ConcurrencyLimiter(1)
  /** One entry per change not yet answered, so a photo changed twice is listed twice. */
  private readonly unsavedIds: string[] = []
  /** Whether Immich holds a pick for each photo in unsavedIds. */
  private readonly savedPicks = new Map<string, boolean>()

  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Shows the pick at once, and goes back to what Immich holds when the last change fails. */
  async setPicked(photoId: string, isPicked: boolean): Promise<void> {
    const { isTrashing, state } = this.sessionRepository.get()
    if (isTrashing) return
    if (!this.savedPicks.has(photoId)) {
      this.savedPicks.set(photoId, state.album.pickedIds.has(photoId))
    }
    this.unsavedIds.push(photoId)
    this.showPick(photoId, isPicked)
    this.reportUnsaved()
    const failure = await this.save(photoId, isPicked)
    this.unsavedIds.splice(this.unsavedIds.indexOf(photoId), 1)
    if (!this.unsavedIds.includes(photoId)) this.finishPhoto(photoId, failure)
    this.reportUnsaved()
  }

  /** Null when saved, or else why not. */
  private async save(photoId: string, isPicked: boolean): Promise<string | null> {
    try {
      await this.queue.run(() => this.api.setPicked(photoId, isPicked))
      this.savedPicks.set(photoId, isPicked)
      return null
    } catch (error) {
      return (error as Error).message
    }
  }

  private finishPhoto(photoId: string, failure: string | null): void {
    const isPicked = this.savedPicks.get(photoId) === true
    this.savedPicks.delete(photoId)
    if (failure === null) return
    this.showPick(photoId, isPicked)
    const message = `The pick was not saved, so it is undone. ${failure}`
    this.sessionRepository.change({ message })
  }

  private showPick(photoId: string, isPicked: boolean): void {
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.setPicked(photoId, isPicked)),
    )
  }

  private reportUnsaved(): void {
    this.sessionRepository.change({ hasUnsavedPicks: this.unsavedIds.length > 0 })
  }
}

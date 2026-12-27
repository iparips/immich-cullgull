import { ConcurrencyLimiter } from '../../concurrency'
import type { PageApi } from '../../page-api'
import type { PhotoMark, ToggledMark } from '../../wire/models/photo-mark'
import type { CullSessionRepository } from './cull-session-repository'

/** Saves marks one at a time, so picking then culling a photo reaches Immich in that order. */
export class MarkSaver {
  private readonly queue = new ConcurrencyLimiter(1)
  /** One entry per change not yet answered, so a photo changed twice is listed twice. */
  private readonly unsavedIds: string[] = []
  /** What Immich holds for each photo in unsavedIds. */
  private readonly savedMarks = new Map<string, PhotoMark>()

  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Shows the mark at once, and goes back to what Immich holds when the last change fails. */
  async toggle(photoId: string, toggled: ToggledMark): Promise<void> {
    const { isTrashing, state } = this.sessionRepository.get()
    if (isTrashing) return
    if (!this.savedMarks.has(photoId)) {
      this.savedMarks.set(photoId, state.album.getMark(photoId))
    }
    const mark = state.album.getToggledMark(photoId, toggled)
    this.unsavedIds.push(photoId)
    this.showMark(photoId, mark)
    this.reportUnsaved()
    const failure = await this.save(photoId, mark)
    this.unsavedIds.splice(this.unsavedIds.indexOf(photoId), 1)
    if (!this.unsavedIds.includes(photoId)) this.finishPhoto(photoId, failure)
    this.reportUnsaved()
  }

  /** Null when saved, or else why not. */
  private async save(photoId: string, mark: PhotoMark): Promise<string | null> {
    try {
      await this.queue.run(() => this.api.setMark(photoId, mark))
      this.savedMarks.set(photoId, mark)
      return null
    } catch (error) {
      return (error as Error).message
    }
  }

  private finishPhoto(photoId: string, failure: string | null): void {
    const mark = this.savedMarks.get(photoId) ?? 'none'
    this.savedMarks.delete(photoId)
    if (failure === null) return
    this.showMark(photoId, mark)
    const message = `The change was not saved, so it is undone. ${failure}`
    this.sessionRepository.change({ message })
  }

  private showMark(photoId: string, mark: PhotoMark): void {
    this.sessionRepository.changeState((state) =>
      state.replaceAlbum(state.album.setMark(photoId, mark)),
    )
  }

  private reportUnsaved(): void {
    this.sessionRepository.change({ hasUnsavedMarks: this.unsavedIds.length > 0 })
  }
}

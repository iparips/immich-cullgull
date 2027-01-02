import { ConcurrencyLimiter } from '../../../shared/concurrency'
import type { PageApi } from '../../page-api'
import type { PhotoMark, ToggledMark } from '../../wire/models/photo-mark'
import type { CullSessionRepository } from './cull-session-repository'

interface SavedPhoto {
  mark: PhotoMark
  isFavourite: boolean
}

/**
 * Saves changes one at a time, so picking then culling a photo reaches Immich in that order.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: writes
 */
export class MarkSaver {
  private readonly queue = new ConcurrencyLimiter(1)
  /** One entry per change not yet answered, so a photo changed twice is listed twice. */
  private readonly unsavedIds: string[] = []
  /** What Immich holds for each photo in unsavedIds. */
  private readonly savedPhotos = new Map<string, SavedPhoto>()
  /** The last failure of each photo in unsavedIds, kept while later changes to it are saved. */
  private readonly failures = new Map<string, string>()

  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  toggle(photoId: string, toggled: ToggledMark): Promise<void> {
    const { album } = this.sessionRepository.get().state
    return this.setMark(photoId, album.getToggledMark(photoId, toggled))
  }

  setMark(photoId: string, mark: PhotoMark): Promise<void> {
    const { album } = this.sessionRepository.get().state
    const changed = { mark, isFavourite: album.isFavourite(photoId) }
    return this.change(photoId, changed, () => this.saveMark(photoId, mark))
  }

  /** A new favourite is picked too, and one that stops being a favourite keeps its pick. */
  toggleFavourite(photoId: string): Promise<void> {
    const { album } = this.sessionRepository.get().state
    const isFavourite = !album.isFavourite(photoId)
    const mark = isFavourite ? 'picked' : album.getMark(photoId)
    return this.change(photoId, { mark, isFavourite }, async () => {
      // First, since the photo may be picked only for being a favourite.
      if (mark === 'picked') await this.saveMark(photoId, mark)
      await this.api.setFavourite(photoId, isFavourite)
      this.keepSaved(photoId, { isFavourite })
    })
  }

  /** Shows the change at once, and goes back to what Immich holds when it is not all saved. */
  private async change(
    photoId: string,
    changed: SavedPhoto,
    saveFn: () => Promise<void>,
  ): Promise<void> {
    if (this.sessionRepository.get().isMoving) return
    this.rememberSaved(photoId)
    this.unsavedIds.push(photoId)
    this.show(photoId, changed)
    this.reportUnsaved()
    const failure = await this.save(saveFn)
    this.unsavedIds.splice(this.unsavedIds.indexOf(photoId), 1)
    if (failure !== null) this.failures.set(photoId, failure)
    if (!this.unsavedIds.includes(photoId)) this.finishPhoto(photoId, failure !== null)
    this.reportUnsaved()
  }

  /** Before its first change alone, since the page shows more than Immich holds after that. */
  private rememberSaved(photoId: string): void {
    if (this.savedPhotos.has(photoId)) return
    const { album } = this.sessionRepository.get().state
    const saved = { mark: album.getMark(photoId), isFavourite: album.isFavourite(photoId) }
    this.savedPhotos.set(photoId, saved)
  }

  /** Null when saved, or else why not. */
  private async save(saveFn: () => Promise<void>): Promise<string | null> {
    try {
      await this.queue.run(saveFn)
      return null
    } catch (error) {
      return (error as Error).message
    }
  }

  private async saveMark(photoId: string, mark: PhotoMark): Promise<void> {
    await this.api.setMark(photoId, mark)
    this.keepSaved(photoId, { mark })
  }

  private keepSaved(photoId: string, saved: Partial<SavedPhoto>): void {
    const before = this.savedPhotos.get(photoId)
    if (before) this.savedPhotos.set(photoId, { ...before, ...saved })
  }

  /** An earlier failure is passed over when a later change has made up for it. */
  private finishPhoto(photoId: string, hasLastFailed: boolean): void {
    const saved = this.savedPhotos.get(photoId)
    const failure = this.failures.get(photoId)
    this.savedPhotos.delete(photoId)
    this.failures.delete(photoId)
    if (!saved || failure === undefined) return
    if (!hasLastFailed && this.isShown(photoId, saved)) return
    this.show(photoId, saved)
    const message = `The change was not saved, so it is undone. ${failure}`
    this.sessionRepository.change({ message })
  }

  private isShown(photoId: string, { mark, isFavourite }: SavedPhoto): boolean {
    const { album } = this.sessionRepository.get().state
    return album.getMark(photoId) === mark && album.isFavourite(photoId) === isFavourite
  }

  private show(photoId: string, { mark, isFavourite }: SavedPhoto): void {
    this.sessionRepository.changeState((state) => {
      const marked = state.album.setMark(photoId, mark)
      const isChanged = isFavourite !== marked.isFavourite(photoId)
      return state.replaceAlbum(isChanged ? marked.setFavourite(photoId, isFavourite) : marked)
    })
  }

  private reportUnsaved(): void {
    this.sessionRepository.change({ hasUnsavedMarks: this.unsavedIds.length > 0 })
  }
}

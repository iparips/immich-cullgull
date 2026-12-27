import { ConcurrencyLimiter } from '../../concurrency'
import type { PageApi } from '../../page-api'
import type { PhotoMark, ToggledMark } from '../../wire/models/photo-mark'
import type { CullSessionRepository } from './cull-session-repository'

interface SavedPhoto {
  mark: PhotoMark
  isFavourite: boolean
}

/** Saves changes one at a time, so picking then culling a photo reaches Immich in that order. */
export class MarkSaver {
  private readonly queue = new ConcurrencyLimiter(1)
  /** One entry per change not yet answered, so a photo changed twice is listed twice. */
  private readonly unsavedIds: string[] = []
  /** What Immich holds for each photo in unsavedIds. */
  private readonly savedPhotos = new Map<string, SavedPhoto>()

  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  toggle(photoId: string, toggled: ToggledMark): Promise<void> {
    const { album } = this.sessionRepository.get().state
    const mark = album.getToggledMark(photoId, toggled)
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

  /** Shows the change at once, and goes back to what Immich holds when the last one fails. */
  private async change(
    photoId: string,
    changed: SavedPhoto,
    saveFn: () => Promise<void>,
  ): Promise<void> {
    const { isMoving, state } = this.sessionRepository.get()
    if (isMoving) return
    if (!this.savedPhotos.has(photoId)) {
      const { album } = state
      const saved = { mark: album.getMark(photoId), isFavourite: album.isFavourite(photoId) }
      this.savedPhotos.set(photoId, saved)
    }
    this.unsavedIds.push(photoId)
    this.show(photoId, changed)
    this.reportUnsaved()
    const failure = await this.save(saveFn)
    this.unsavedIds.splice(this.unsavedIds.indexOf(photoId), 1)
    if (!this.unsavedIds.includes(photoId)) this.finishPhoto(photoId, failure)
    this.reportUnsaved()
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

  private finishPhoto(photoId: string, failure: string | null): void {
    const saved = this.savedPhotos.get(photoId)
    this.savedPhotos.delete(photoId)
    if (failure === null || !saved) return
    this.show(photoId, saved)
    const message = `The change was not saved, so it is undone. ${failure}`
    this.sessionRepository.change({ message })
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

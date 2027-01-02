import { ConcurrencyLimiter } from '../../shared/concurrency'
import type { Photo } from '../../shared/wire/models/photo'
import type { DecodedPhoto } from './decoded-photo'
import { FullSizePhoto, type FullSizeStatus } from './full-size-photo'
import { PixelBudget } from './pixel-budget'
import type { Size } from './size'

// A browser allows 6 connections to one server, so 2 stay free for previews and picks.
const DOWNLOADS_AT_ONCE = 4
const DECODES_AT_ONCE = 2

export interface FullSizePorts {
  downloadFn: (photo: Photo, signal: AbortSignal) => Promise<Blob>
  decodeFn: (file: Blob, size: Size) => Promise<DecodedPhoto>
  onChange: () => void
}

/**
 * Loads one open group's full-size photos, keeping those shown within a budget of pixels.
 *
 * Externals:
 * - Cullgull's server: reads
 */
export class FullSizeLoader {
  private readonly downloads = new ConcurrencyLimiter(DOWNLOADS_AT_ONCE)
  private readonly decodes = new ConcurrencyLimiter(DECODES_AT_ONCE)
  private readonly closing = new AbortController()
  private readonly photos = new Map<string, FullSizePhoto>()
  /** The size each shown photo may be opened at. A hidden photo has none. */
  private shares = new Map<string, Size>()
  private readonly queuedIds = new Set<string>()

  constructor(
    private readonly ports: FullSizePorts,
    private readonly budget: number,
  ) {}

  open(photos: readonly Photo[]): void {
    photos.forEach((photo) => this.photos.set(photo.id, new FullSizePhoto(photo)))
    this.setShown(photos.map(({ id }) => id))
    this.photos.forEach((photo) => this.load(photo))
  }

  /** For a photo that failed. */
  retry(photoId: string): void {
    const photo = this.photos.get(photoId)
    if (photo?.getStatus() !== 'failed') return
    this.load(photo)
    this.ports.onChange()
  }

  setShown(photoIds: readonly string[]): void {
    const shown = photoIds.flatMap((id) => this.photos.get(id)?.photo ?? [])
    const sizes = PixelBudget.allocate(shown, this.budget)
    this.shares = new Map(shown.map(({ id }, index) => [id, sizes[index]]))
    // Every release comes first, so opening the others never goes over the budget.
    this.photos.forEach((photo) => this.releaseWhenOverShare(photo))
    this.photos.forEach((photo) => this.queueOpening(photo))
  }

  getStatus(photoId: string): FullSizeStatus {
    return this.photos.get(photoId)?.getStatus() ?? 'loading'
  }

  getDecoded(photoId: string): DecodedPhoto | null {
    return this.photos.get(photoId)?.getDecoded() ?? null
  }

  close(): void {
    this.closing.abort()
    this.photos.forEach((photo) => photo.release())
    this.photos.clear()
  }

  private releaseWhenOverShare(photo: FullSizePhoto): void {
    const share = this.shares.get(photo.photo.id)
    if (share && !photo.isOver(share)) return
    const wasOpen = photo.getDecoded() !== null
    photo.release()
    if (wasOpen) this.ports.onChange()
  }

  private load(photo: FullSizePhoto): void {
    photo.startAttempt()
    void this.downloads.run(() => this.download(photo))
  }

  private async download(photo: FullSizePhoto): Promise<void> {
    if (this.closing.signal.aborted) return
    try {
      photo.keepFile(await this.ports.downloadFn(photo.photo, this.closing.signal))
      this.queueOpening(photo)
    } catch {
      this.retryOrMarkFailed(photo)
    }
  }

  private queueOpening(photo: FullSizePhoto): void {
    const { id } = photo.photo
    const share = this.shares.get(id)
    const isWaiting = this.closing.signal.aborted || this.queuedIds.has(id)
    if (isWaiting || !share || !photo.needsOpening(share)) return
    this.queuedIds.add(id)
    void this.decodes.run(() => this.openAtShare(photo))
  }

  /** What is shown can change while a photo waits or opens, so the share is read again each time. */
  private async openAtShare(photo: FullSizePhoto): Promise<void> {
    const share = this.shares.get(photo.photo.id)
    const file = photo.getFile()
    if (!this.closing.signal.aborted && share && file) await this.decode(photo, file, share)
    this.queuedIds.delete(photo.photo.id)
    this.queueOpening(photo)
  }

  private async decode(photo: FullSizePhoto, file: Blob, size: Size): Promise<void> {
    try {
      const decoded = await this.ports.decodeFn(file, size)
      this.placeOrRelease(photo, decoded, size)
    } catch {
      this.retryOrMarkFailed(photo)
    }
  }

  private placeOrRelease(photo: FullSizePhoto, decoded: DecodedPhoto, size: Size): void {
    if (!this.isStillWanted(photo, size)) return decoded.release()
    photo.replaceDecoded(decoded, size)
    this.ports.onChange()
  }

  private isStillWanted(photo: FullSizePhoto, size: Size): boolean {
    const share = this.shares.get(photo.photo.id)
    return !this.closing.signal.aborted && share !== undefined && size.width <= share.width
  }

  private retryOrMarkFailed(photo: FullSizePhoto): void {
    if (this.closing.signal.aborted) return
    if (photo.canRetryUnasked()) return this.load(photo)
    photo.markFailed()
    this.ports.onChange()
  }
}

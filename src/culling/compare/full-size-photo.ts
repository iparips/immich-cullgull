import type { Photo } from '../../shared/wire/models/photo'
import type { DecodedPhoto } from './decoded-photo'
import type { Size } from './size'

const MOST_AUTOMATIC_ATTEMPTS = 2
const GROWTH_WORTH_REOPENING = 1.25

export type FullSizeStatus = 'loading' | 'ready' | 'reduced' | 'preview-only' | 'failed'

const countPixels = ({ width, height }: Size) => width * height

/** One photo's file and opened pixels, held by FullSizeLoader while its group is open. */
export class FullSizePhoto {
  private file: Blob | null = null
  private decoded: DecodedPhoto | null = null
  private openedSize: Size | null = null
  private hasFailed = false
  private attemptCount = 0

  constructor(readonly photo: Photo) {}

  /** Drops the file too, since a broken one would fail to open again. */
  startAttempt(): void {
    this.attemptCount += 1
    this.file = null
    this.hasFailed = false
  }

  canRetryUnasked(): boolean {
    return this.attemptCount < MOST_AUTOMATIC_ATTEMPTS
  }

  keepFile(file: Blob): void {
    this.file = file
  }

  getFile(): Blob | null {
    return this.file
  }

  getDecoded(): DecodedPhoto | null {
    return this.decoded
  }

  getStatus(): FullSizeStatus {
    if (this.hasFailed) return 'failed'
    if (!this.decoded || !this.openedSize) return 'loading'
    if (this.decoded.full.width < this.openedSize.width) return 'preview-only'
    return this.isBelowTrueSize(this.openedSize) ? 'reduced' : 'ready'
  }

  needsOpening(share: Size): boolean {
    const status = this.getStatus()
    if (status === 'loading') return this.file !== null
    return status === 'reduced' && this.isWorthReopening(share)
  }

  isOver(share: Size): boolean {
    return this.openedSize !== null && countPixels(this.openedSize) > countPixels(share)
  }

  replaceDecoded(decoded: DecodedPhoto, openedSize: Size): void {
    this.release()
    this.decoded = decoded
    this.openedSize = openedSize
  }

  markFailed(): void {
    this.hasFailed = true
  }

  release(): void {
    this.decoded?.release()
    this.decoded = null
    this.openedSize = null
  }

  /** Reaching true size always is, or a photo could stay reduced with nothing left to hide. */
  private isWorthReopening(share: Size): boolean {
    const growth = countPixels(share) / countPixels(this.openedSize ?? share)
    return growth >= GROWTH_WORTH_REOPENING || !this.isBelowTrueSize(share)
  }

  private isBelowTrueSize(size: Size): boolean {
    return size.width < this.photo.width
  }
}

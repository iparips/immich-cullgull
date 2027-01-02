import { ThumbnailSize } from './thumbnail-size'

const KEY = 'immich-keepers.thumbnail-size'

/**
 * Keeps the one size for every album, in this browser's localStorage.
 *
 * Externals:
 * - Browser localStorage: reads, writes
 */
export class ThumbnailSizeRepository {
  /** SMALLEST when nothing usable is stored, or the browser refuses. */
  static read(): ThumbnailSize {
    try {
      return ThumbnailSize.parse(window.localStorage.getItem(KEY))
    } catch {
      return ThumbnailSize.SMALLEST
    }
  }

  static save(size: ThumbnailSize): void {
    try {
      window.localStorage.setItem(KEY, `${size.imageHeight}`)
    } catch {
      // The browser refuses. The size then lasts until the grid closes.
    }
  }
}

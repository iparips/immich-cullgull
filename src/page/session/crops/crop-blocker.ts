import type { SessionContents } from '../cull-session'

export class CropBlocker {
  /** Null when a crop may be saved or undone. */
  static findReason({ isMoving, hasUnsavedMarks, changingAlbums }: SessionContents): string | null {
    if (isMoving) return 'Saving'
    if (hasUnsavedMarks) return 'Saving marks'
    return changingAlbums.size > 0 ? 'Changing an album' : null
  }
}

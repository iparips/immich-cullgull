import { AlbumChangeBlocker } from '../albums/album-change-blocker'
import { AlbumRemoval } from '../albums/album-removal'
import { CropBlocker } from '../crops/crop-blocker'
import { CropStep } from '../crops/crop-step'
import type { SessionContents } from '../cull-session'
import { CullStep } from '../moves/cull-step'
import type { UndoStep } from './undo-history'

export class UndoBlocker {
  /** A move waits for unsaved marks, which reading the album again would lose. */
  static isBlocked(contents: SessionContents, step: UndoStep): boolean {
    if (contents.isMoving) return true
    if (step instanceof CropStep) return CropBlocker.findReason(contents) !== null
    if (step instanceof AlbumRemoval) {
      return AlbumChangeBlocker.isBlocked(contents, step.album.id, step.isFromOpenAlbum)
    }
    return contents.hasUnsavedMarks && !(step instanceof CullStep)
  }
}

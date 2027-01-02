import type { CullSession } from '../../session/cull-session'
import { CropBlocker } from '../../session/crops/crop-blocker'
import { Shortcut } from '../../../../shared/keyboard'
import type { CropDraft } from './crop-draft'

export type ChangeDraftFn = (draft: CropDraft) => CropDraft

interface DraftChanges {
  change: (changeDraftFn: ChangeDraftFn) => void
  undo: () => void
}

const ZOOM_STEP = 1.2
const TILT_STEP = 0.1
const LARGE_TILT_STEP = 1

/**
 * Does what each key and button in the crop tool asks for. None of them acts while a crop is
 * saved.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class CropActions {
  constructor(
    private readonly session: CullSession,
    private readonly photoId: string,
    private readonly changes: DraftChanges,
    private readonly onClose: () => void,
  ) {}

  /** Why the draft may not be saved, or null. */
  findBlocker(draft: CropDraft | null): string | null {
    const reason = CropBlocker.findReason(this.session)
    if (reason !== null) return reason
    if (draft === null) return 'Opening the photo'
    return draft.isChanged ? null : 'Nothing has changed'
  }

  change(changeDraftFn: ChangeDraftFn): void {
    if (!this.session.isMoving) this.changes.change(changeDraftFn)
  }

  save(draft: CropDraft | null): void {
    if (draft && this.findBlocker(draft) === null) {
      void this.session.saveCrop(this.photoId, draft.frame)
    }
  }

  reset(): void {
    this.change((draft) => draft.reset())
  }

  undo(): void {
    if (!this.session.isMoving) this.changes.undo()
  }

  close(): void {
    if (!this.session.isMoving) this.onClose()
  }

  buildShortcuts(draft: CropDraft | null): readonly Shortcut[] {
    const zoomBy = (factor: number) => this.change((shown) => shown.zoomBy(factor))
    return [
      ...this.buildTiltShortcuts(),
      new Shortcut('Zoom in or out', {
        '+': () => zoomBy(ZOOM_STEP),
        '=': () => zoomBy(ZOOM_STEP),
        '-': () => zoomBy(1 / ZOOM_STEP),
      }),
      new Shortcut('Reset the frame and the tilt', { r: () => this.reset() }),
      new Shortcut('Undo the last change to the frame or the tilt', { z: () => this.undo() }),
      new Shortcut('Save', { Enter: () => this.save(draft) }),
      new Shortcut('Cancel', { Escape: () => this.close() }),
    ]
  }

  private buildTiltShortcuts(): readonly Shortcut[] {
    const tiltBy = (degrees: number) => this.change((shown) => shown.tiltBy(degrees))
    return [
      new Shortcut('Tilt a little', {
        ArrowLeft: () => tiltBy(-TILT_STEP),
        ArrowRight: () => tiltBy(TILT_STEP),
      }),
      new Shortcut('Tilt more', {
        'Shift+ArrowLeft': () => tiltBy(-LARGE_TILT_STEP),
        'Shift+ArrowRight': () => tiltBy(LARGE_TILT_STEP),
      }),
    ]
  }
}

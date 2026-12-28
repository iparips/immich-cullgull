import type { CullSession } from '../../session/cull-session'
import { CropBlocker } from '../../session/crops/crop-blocker'
import { Shortcut } from '../shortcuts/shortcut'
import type { CropDraft } from './crop-draft'

export type ChangeDraftFn = (draft: CropDraft) => CropDraft

const ZOOM_STEP = 1.2

/** What each key and button does in the crop tool. None of them acts while a crop is saved. */
export class CropActions {
  constructor(
    private readonly session: CullSession,
    private readonly photoId: string,
    private readonly changeFn: (changeDraftFn: ChangeDraftFn) => void,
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
    if (!this.session.isMoving) this.changeFn(changeDraftFn)
  }

  save(draft: CropDraft | null): void {
    if (draft && this.findBlocker(draft) === null) {
      void this.session.saveCrop(this.photoId, draft.frame)
    }
  }

  reset(): void {
    this.change((draft) => draft.reset())
  }

  close(): void {
    if (!this.session.isMoving) this.onClose()
  }

  buildShortcuts(draft: CropDraft | null): readonly Shortcut[] {
    const zoomBy = (factor: number) => this.change((shown) => shown.zoomBy(factor))
    return [
      new Shortcut('Zoom in or out', {
        '+': () => zoomBy(ZOOM_STEP),
        '=': () => zoomBy(ZOOM_STEP),
        '-': () => zoomBy(1 / ZOOM_STEP),
      }),
      new Shortcut('Reset the frame', { r: () => this.reset() }),
      new Shortcut('Save', { Enter: () => this.save(draft) }),
      new Shortcut('Cancel', { Escape: () => this.close() }),
    ]
  }
}

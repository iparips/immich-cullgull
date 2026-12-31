import type { ChangeDraftFn } from '../crop-actions'
import type { CropDraft } from '../crop-draft'

/** The draft shown, and those before it, one for each gesture that changed it. */
export class DraftHistory {
  private constructor(
    readonly draft: CropDraft,
    private readonly earlier: readonly CropDraft[],
    /** The gesture that made the draft. Null when it was opened or undone to. */
    private readonly gestureId: number | null,
  ) {}

  static open(draft: CropDraft): DraftHistory {
    return new DraftHistory(draft, [], null)
  }

  /** All changes of one gesture, such as a drag, are one step. */
  change(changeDraftFn: ChangeDraftFn, gestureId: number): DraftHistory {
    const changed = changeDraftFn(this.draft)
    if (changed === this.draft) return this
    const isSameGesture = gestureId === this.gestureId
    const earlier = isSameGesture ? this.earlier : [...this.earlier, this.draft]
    return new DraftHistory(changed, earlier, gestureId)
  }

  /** Skips steps that left the frame as it was, such as tilting at the limit. */
  undo(): DraftHistory {
    const index = this.earlier.findLastIndex(({ frame }) => !frame.isSameAs(this.draft.frame))
    if (index < 0) return this
    return new DraftHistory(this.earlier[index], this.earlier.slice(0, index), null)
  }
}

import type { ChangeDraftFn } from '../crop-actions'
import type { FrameCorner, FrameResizer } from './frame-resizer'
import type { Drag, PointerPlace } from './drag-tracker'

export interface Resizing {
  corner: FrameCorner
  factor: number
}

interface ResizeStart {
  corner: FrameCorner
  from: PointerPlace
}

/** Shows the frame at each size, and changes the draft once let go. */
export class ResizeDrag implements Drag {
  private factor = 1

  constructor(
    private readonly start: ResizeStart,
    private readonly resizer: FrameResizer,
    private readonly showFn: (resizing: Resizing | null) => void,
    private readonly changeFn: (changeDraftFn: ChangeDraftFn) => void,
  ) {}

  move({ x, y }: PointerPlace): void {
    const { corner, from } = this.start
    this.factor = this.resizer.findFactor(corner, { x: x - from.x, y: y - from.y })
    this.showFn({ corner, factor: this.factor })
  }

  end(): void {
    this.showFn(null)
    this.changeFn((shown) => shown.setFrame(this.resizer.resize(this.start.corner, this.factor)))
  }

  cancel(): void {
    this.showFn(null)
  }
}

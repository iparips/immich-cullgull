import type { ChangeDraftFn } from '../crop-actions'
import type { Drag, PointerPlace } from './drag-tracker'

const FULL_TURN = 360

/** Tilts the photo by as much as the pointer turns around the frame's centre. */
export class TiltDrag implements Drag {
  constructor(
    private readonly centre: PointerPlace,
    private readonly from: PointerPlace,
    private readonly tilt: number,
    private readonly changeFn: (changeDraftFn: ChangeDraftFn) => void,
  ) {}

  move(to: PointerPlace): void {
    this.tiltTo(this.tilt + this.measureTurn(to))
  }

  end(): void {}

  cancel(): void {
    this.tiltTo(this.tilt)
  }

  private tiltTo(tilt: number): void {
    this.changeFn((shown) => shown.setTilt(tilt))
  }

  /** Degrees clockwise, the shorter way. */
  private measureTurn(to: PointerPlace): number {
    const degrees = this.measureAngle(to) - this.measureAngle(this.from)
    return degrees - Math.round(degrees / FULL_TURN) * FULL_TURN
  }

  private measureAngle({ x, y }: PointerPlace): number {
    return (Math.atan2(y - this.centre.y, x - this.centre.x) * 180) / Math.PI
  }
}

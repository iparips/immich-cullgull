const WHEEL_REST_MS = 500

/** Numbers what the user does: each press, with all until the next, and each run of the wheel. */
export class GestureCounter {
  private count = 0
  /** Null after a press, which ends a run. */
  private lastWheelTime: number | null = null

  get gestureId(): number {
    return this.count
  }

  /** Returns what stops it. */
  listen(): () => void {
    const closing = new AbortController()
    // Before any element can act on the event, or stop it.
    const options = { capture: true, passive: true, signal: closing.signal }
    window.addEventListener('pointerdown', () => this.countPress(), options)
    // A pinch on a trackpad in Safari.
    window.addEventListener('gesturestart', () => this.countPress(), options)
    window.addEventListener('keydown', ({ repeat }) => !repeat && this.countPress(), options)
    window.addEventListener('wheel', ({ timeStamp }) => this.countWheel(timeStamp), options)
    return () => closing.abort()
  }

  private countPress(): void {
    this.count += 1
    this.lastWheelTime = null
  }

  private countWheel(time: number): void {
    const isSameRun = this.lastWheelTime !== null && time - this.lastWheelTime < WHEEL_REST_MS
    if (!isSameRun) this.count += 1
    this.lastWheelTime = time
  }
}

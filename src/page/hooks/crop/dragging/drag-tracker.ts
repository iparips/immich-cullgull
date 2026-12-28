/** In pixels of the window. */
export interface PointerPlace {
  x: number
  y: number
}

/** What one drag does. It ends or is cancelled once. */
export interface Drag {
  move(to: PointerPlace): void
  end(): void
  cancel(): void
}

/**
 * Follows the pointer across the window until it is let go. The browser may never tell of a
 * release, so a move without a button ends the drag too.
 */
export class DragTracker {
  private readonly closing = new AbortController()

  constructor(private readonly drag: Drag) {
    const options = { capture: true, signal: this.closing.signal }
    window.addEventListener('pointermove', (event) => this.follow(event), options)
    window.addEventListener('pointerup', () => this.end(), options)
    window.addEventListener('pointercancel', () => this.cancel(), options)
  }

  get isActive(): boolean {
    return !this.closing.signal.aborted
  }

  end(): void {
    this.stop()
    this.drag.end()
  }

  /** Leaves the drag as it is. */
  stop(): void {
    this.closing.abort()
  }

  private cancel(): void {
    this.stop()
    this.drag.cancel()
  }

  private follow({ buttons, clientX, clientY }: PointerEvent): void {
    if (buttons === 0) this.end()
    else this.drag.move({ x: clientX, y: clientY })
  }
}

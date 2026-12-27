import type { ViewportController } from './viewport-controller'

const WHEEL_ZOOM_SPEED = 0.002
// A trackpad pinch arrives as a wheel with Ctrl held, in much smaller steps.
const PINCH_ZOOM_SPEED = 0.01
// Less than this is a click, which goes to the photo under the pointer.
const SHORTEST_DRAG_PIXELS = 3

/** Turns the wheel, drags and size changes of the tiles' area into calls on the controller. */
export class ViewportGestures {
  private lastPoint: { x: number; y: number } | null = null

  private constructor(
    private readonly area: HTMLElement,
    private readonly controller: ViewportController,
  ) {}

  /** Returns the function that stops listening. */
  static listen(area: HTMLElement, controller: ViewportController): () => void {
    const gestures = new ViewportGestures(area, controller)
    const listening = new AbortController()
    const { signal } = listening
    area.addEventListener('wheel', (event) => gestures.zoom(event), { signal, passive: false })
    area.addEventListener('pointerdown', (event) => gestures.startDrag(event), { signal })
    area.addEventListener('pointermove', (event) => gestures.drag(event), { signal })
    area.addEventListener('pointerup', () => gestures.endDrag(), { signal })
    area.addEventListener('pointercancel', () => gestures.endDrag(), { signal })
    // A preview's own width is known only once it loads.
    area.addEventListener('load', () => controller.schedulePaint(), { signal, capture: true })
    const resizeObserver = new ResizeObserver(() => controller.layOut())
    resizeObserver.observe(area)
    return () => {
      listening.abort()
      resizeObserver.disconnect()
      controller.stop()
    }
  }

  private zoom(event: WheelEvent): void {
    event.preventDefault()
    const speed = event.ctrlKey ? PINCH_ZOOM_SPEED : WHEEL_ZOOM_SPEED
    const factor = Math.exp(-event.deltaY * speed)
    const stage = (event.target as Element).closest('.stage')
    if (!stage) return this.controller.zoomBy(factor)
    const { left, top, width, height } = stage.getBoundingClientRect()
    this.controller.zoomAround(factor, {
      x: event.clientX - left - width / 2,
      y: event.clientY - top - height / 2,
    })
  }

  private startDrag(event: PointerEvent): void {
    if (event.button !== 0 || !(event.target as Element).closest('.stage')) return
    this.lastPoint = { x: event.clientX, y: event.clientY }
  }

  private drag({ clientX, clientY, pointerId, buttons }: PointerEvent): void {
    // A button let go outside the area sends no pointerup here.
    if (buttons === 0) this.endDrag()
    if (!this.lastPoint) return
    const [x, y] = [clientX - this.lastPoint.x, clientY - this.lastPoint.y]
    const isDragging = this.area.hasPointerCapture(pointerId)
    if (!isDragging && Math.hypot(x, y) < SHORTEST_DRAG_PIXELS) return
    this.area.setPointerCapture(pointerId)
    this.controller.moveBy(x, y)
    this.lastPoint = { x: clientX, y: clientY }
  }

  private endDrag(): void {
    this.lastPoint = null
  }
}

import type { ViewportControls } from '../use-viewport'
import { Shortcut } from '../../../../shared/keyboard'

const ZOOM_STEP = 1.5
const MOVE_STEP_PIXELS = 120

export class ZoomShortcuts {
  /** Shift and an arrow moves the zoomed area, so the photos go the other way. */
  static build(controls: ViewportControls): readonly Shortcut[] {
    return [
      new Shortcut('Zoom in, out, reset', {
        '+': () => controls.zoomBy(ZOOM_STEP),
        '=': () => controls.zoomBy(ZOOM_STEP),
        '-': () => controls.zoomBy(1 / ZOOM_STEP),
        '0': () => controls.reset(),
      }),
      new Shortcut('Move the zoomed area', {
        'Shift+ArrowLeft': () => controls.moveBy(MOVE_STEP_PIXELS, 0),
        'Shift+ArrowRight': () => controls.moveBy(-MOVE_STEP_PIXELS, 0),
        'Shift+ArrowUp': () => controls.moveBy(0, MOVE_STEP_PIXELS),
        'Shift+ArrowDown': () => controls.moveBy(0, -MOVE_STEP_PIXELS),
      }),
    ]
  }
}

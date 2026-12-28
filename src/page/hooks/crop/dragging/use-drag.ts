import { type PointerEvent, useEffect, useRef } from 'react'
import { type Drag, DragTracker, type PointerPlace } from './drag-tracker'

const MAIN_BUTTON = 0

/** Ctrl with a click opens the menu on a Mac, and a second finger drags nothing. */
const canStart = ({ button, ctrlKey, isPrimary }: PointerEvent) =>
  button === MAIN_BUTTON && !ctrlKey && isPrimary

/** Builds what to do when an element to drag is pressed. It keeps the pointer from then on. */
export function useDrag() {
  const trackerRef = useRef<DragTracker | null>(null)
  useEffect(() => () => trackerRef.current?.stop(), [])

  return (startFn: (from: PointerPlace) => Drag) => (event: PointerEvent) => {
    if (!canStart(event)) return
    // Not also a drag of what lies behind.
    event.stopPropagation()
    if (trackerRef.current?.isActive) return trackerRef.current.end()
    event.currentTarget.setPointerCapture(event.pointerId)
    trackerRef.current = new DragTracker(startFn({ x: event.clientX, y: event.clientY }))
  }
}

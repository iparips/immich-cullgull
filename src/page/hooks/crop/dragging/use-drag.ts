import { type PointerEvent, useRef } from 'react'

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

const MAIN_BUTTON = 0

const readPlace = ({ clientX, clientY }: PointerEvent): PointerPlace => ({ x: clientX, y: clientY })

/** Builds the handlers of an element to drag, which keeps the pointer once pressed. */
export function useDrag() {
  const dragRef = useRef<Drag | null>(null)
  const finish = (finishFn: (drag: Drag) => void) => {
    const drag = dragRef.current
    dragRef.current = null
    if (drag) finishFn(drag)
  }
  return (startFn: (from: PointerPlace) => Drag) => ({
    onPointerDown: (event: PointerEvent) => {
      if (event.button !== MAIN_BUTTON || dragRef.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      dragRef.current = startFn(readPlace(event))
    },
    onPointerMove: (event: PointerEvent) => dragRef.current?.move(readPlace(event)),
    onPointerUp: () => finish((drag) => drag.end()),
    onPointerCancel: () => finish((drag) => drag.cancel()),
  })
}

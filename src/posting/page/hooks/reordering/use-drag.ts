import { useEffect, useState } from 'react'

export interface Drag {
  draggedId: string | null
  startDrag: (id: string) => void
}

export interface DragOptions {
  /** What holds the ID of each element that can be dragged over. */
  attribute: string
  /** Once at the end of a drag, a cancelled one too. */
  onDrop?: () => void
}

/** Tells which element the pointer is over, by that attribute, until the button is let go. */
export function useDrag(
  onDragOver: (draggedId: string, overId: string) => void,
  { attribute, onDrop }: DragOptions,
): Drag {
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const handleMove = ({ target }: PointerEvent) => {
    const overId = findId(target, attribute)
    if (draggedId !== null && overId !== null && overId !== draggedId) onDragOver(draggedId, overId)
  }
  const stop = () => {
    setDraggedId(null)
    onDrop?.()
  }
  usePointer(draggedId !== null, handleMove, stop)
  return { draggedId, startDrag: setDraggedId }
}

/** On the window, since the handle moves in the page as the elements change places. */
function usePointer(isOn: boolean, onMove: (event: PointerEvent) => void, onStop: () => void) {
  useEffect(() => {
    if (!isOn) return
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onStop)
    window.addEventListener('pointercancel', onStop)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onStop)
      window.removeEventListener('pointercancel', onStop)
    }
  })
}

function findId(target: EventTarget | null, attribute: string): string | null {
  if (!(target instanceof Element)) return null
  return target.closest(`[${attribute}]`)?.getAttribute(attribute) ?? null
}

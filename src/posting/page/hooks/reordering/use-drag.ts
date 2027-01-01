import { useEffect, useState } from 'react'

export interface Drag {
  draggedId: string | null
  startDrag: (assetId: string) => void
}

/** Tells which photo the pointer is over, by its data-asset-id, until the button is let go. */
export function useDrag(onDragOver: (draggedId: string, overId: string) => void): Drag {
  const [draggedId, setDraggedId] = useState<string | null>(null)
  // On the window, since the handle moves in the page as the photos change places.
  useEffect(() => {
    if (draggedId === null) return
    const handleMove = ({ target }: PointerEvent) => {
      const overId = findAssetId(target)
      if (overId !== null && overId !== draggedId) onDragOver(draggedId, overId)
    }
    const stop = () => setDraggedId(null)
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
  })
  return { draggedId, startDrag: setDraggedId }
}

function findAssetId(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  return target.closest('[data-asset-id]')?.getAttribute('data-asset-id') ?? null
}

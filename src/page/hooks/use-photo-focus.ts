import { useEffect, useState } from 'react'
import type { Shortcuts } from './use-shortcuts'

interface PhotoFocus {
  focusedId: string | null
  focus(photoId: string): void
  arrowShortcuts: Shortcuts
}

/** Which photo the keyboard acts on. A new startId moves the focus to it. */
export function usePhotoFocus(
  photoIds: readonly string[],
  startId: string | null,
  getColumnCountFn: () => number,
): PhotoFocus {
  const [index, setIndex] = useState(0)
  // The focused photo can be hidden or trashed, and the one that takes its place gets the focus.
  const focusedIndex = Math.min(index, photoIds.length - 1)
  const focus = (photoId: string) => setIndex(Math.max(0, photoIds.indexOf(photoId)))
  const moveBy = (step: number) => {
    if (photoIds[focusedIndex + step] !== undefined) setIndex(focusedIndex + step)
  }

  useEffect(() => {
    if (startId !== null) focus(startId)
  }, [startId])

  return {
    focusedId: photoIds[focusedIndex] ?? null,
    focus,
    arrowShortcuts: buildArrowShortcuts(moveBy, getColumnCountFn),
  }
}

function buildArrowShortcuts(
  moveByFn: (step: number) => void,
  getColumnCountFn: () => number,
): Shortcuts {
  return {
    ArrowLeft: () => moveByFn(-1),
    ArrowRight: () => moveByFn(1),
    ArrowUp: () => moveByFn(-getColumnCountFn()),
    ArrowDown: () => moveByFn(getColumnCountFn()),
  }
}

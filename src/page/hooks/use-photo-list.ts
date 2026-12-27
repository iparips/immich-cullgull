import { type MouseEvent, useEffect, useRef, useState } from 'react'
import type { Shortcuts } from './use-shortcuts'

type PhotoClickHandler = (photoId: string, action: string | undefined) => void

/**
 * A list of photos, one of which the keyboard acts on. Arrows and clicks move that focus, and so
 * does a new startId.
 */
export function usePhotoList(photoIds: readonly string[], startId: string | null) {
  const listRef = useRef<HTMLUListElement>(null)
  const { focusedId, focus, moveBy } = useFocus(photoIds)

  useEffect(() => {
    if (startId !== null) focus(startId)
  }, [startId])

  return {
    listRef,
    focusedId,
    arrowShortcuts: buildArrowShortcuts(moveBy, () => countColumns(listRef.current)),
    buildClickHandler: (onPhotoClick: PhotoClickHandler) => (event: MouseEvent) =>
      readClick(event.target as Element, (photoId, action) => {
        focus(photoId)
        onPhotoClick(photoId, action)
      }),
  }
}

function useFocus(photoIds: readonly string[]) {
  const [index, setIndex] = useState(0)
  // The focused photo can be hidden or trashed, and the one that takes its place gets the focus.
  const focusedIndex = Math.min(index, photoIds.length - 1)
  return {
    focusedId: photoIds[focusedIndex] ?? null,
    focus: (photoId: string) => setIndex(Math.max(0, photoIds.indexOf(photoId))),
    moveBy: (step: number) => {
      if (photoIds[focusedIndex + step] !== undefined) setIndex(focusedIndex + step)
    },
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

/** The browser chooses how many cells fit in a row, so the first row is counted. */
function countColumns(list: HTMLUListElement | null): number {
  const cells = [...(list?.children ?? [])] as HTMLElement[]
  return cells.filter(({ offsetTop }) => offsetTop === cells[0].offsetTop).length
}

/** Passes on which photo was clicked, and on which of its buttons. */
function readClick(target: Element, onPhotoClick: PhotoClickHandler): void {
  const photoId = target.closest<HTMLElement>('[data-photo-id]')?.dataset.photoId
  const action = target.closest<HTMLElement>('[data-action]')?.dataset.action
  if (photoId) onPhotoClick(photoId, action)
}

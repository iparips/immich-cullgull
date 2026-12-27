import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { Shortcut } from './shortcuts/shortcut'

type PhotoClickHandler = (photoId: string, action: string | undefined, isShifted: boolean) => void

interface PhotoListPorts {
  /** The first photo with the focus. The first listed when null. */
  initialId: string | null
  /** Takes the focus whenever it changes, but not at the start. */
  startId: string | null
}

/** A list of photos, one of which the keyboard acts on. Arrows and clicks move that focus. */
export function usePhotoList(photoIds: readonly string[], { initialId, startId }: PhotoListPorts) {
  const listRef = useRef<HTMLUListElement>(null)
  const lastStartId = useRef(startId)
  const { focusedId, focus, moveBy } = useFocus(photoIds, initialId)

  useEffect(() => {
    if (startId !== null && startId !== lastStartId.current) focus(startId)
    lastStartId.current = startId
  }, [startId])

  return {
    listRef,
    focusedId,
    focus,
    arrowShortcuts: buildArrowShortcuts(moveBy, () => countColumns(listRef.current)),
    buildClickHandler: (onPhotoClick: PhotoClickHandler) => (event: MouseEvent) =>
      readClick(event, (photoId, action, isShifted) => {
        focus(photoId)
        onPhotoClick(photoId, action, isShifted)
      }),
  }
}

function useFocus(photoIds: readonly string[], initialId: string | null) {
  const [last, setLast] = useState(() => {
    const initialIndex = initialId === null ? 0 : Math.max(0, photoIds.indexOf(initialId))
    return { id: photoIds[initialIndex], index: initialIndex }
  })
  const foundIndex = photoIds.indexOf(last.id)
  // The focused photo can be hidden or trashed, and the one that takes its place gets the focus.
  const index = foundIndex >= 0 ? foundIndex : Math.min(last.index, photoIds.length - 1)
  const focusAt = (newIndex: number) => {
    if (photoIds[newIndex] !== undefined) setLast({ id: photoIds[newIndex], index: newIndex })
  }
  // Kept by ID, so that photos coming back into the list do not move the focus to another.
  if (index >= 0 && (index !== last.index || foundIndex < 0)) focusAt(index)
  return {
    focusedId: photoIds[index] ?? null,
    focus: (photoId: string) => focusAt(Math.max(0, photoIds.indexOf(photoId))),
    moveBy: (step: number) => focusAt(index + step),
  }
}

function buildArrowShortcuts(
  moveByFn: (step: number) => void,
  getColumnCountFn: () => number,
): readonly Shortcut[] {
  return [
    new Shortcut('Move the focus', {
      ArrowLeft: () => moveByFn(-1),
      ArrowRight: () => moveByFn(1),
      ArrowUp: () => moveByFn(-getColumnCountFn()),
      ArrowDown: () => moveByFn(getColumnCountFn()),
    }),
  ]
}

/** The browser chooses how many cells fit in a row, so the first row is counted. */
function countColumns(list: HTMLUListElement | null): number {
  const cells = [...(list?.children ?? [])] as HTMLElement[]
  return cells.filter(({ offsetTop }) => offsetTop === cells[0].offsetTop).length
}

/** Passes on which photo was clicked, on which of its buttons, and whether with Shift. */
function readClick(event: MouseEvent, onPhotoClick: PhotoClickHandler): void {
  const target = event.target as Element
  const photoId = target.closest<HTMLElement>('[data-photo-id]')?.dataset.photoId
  const action = target.closest<HTMLElement>('[data-action]')?.dataset.action
  if (photoId) onPhotoClick(photoId, action, event.shiftKey)
}

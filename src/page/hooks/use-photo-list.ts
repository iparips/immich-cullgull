import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { Shortcut } from './shortcuts/shortcut'

type PhotoClickHandler = (photoId: string, action: string | undefined, isShifted: boolean) => void

type Direction = -1 | 1

interface PhotoListPorts {
  /** The first photo with the focus. The first listed when null. */
  initialId: string | null
  /** Takes the focus whenever it changes, but not at the start. */
  startId: string | null
  /** By place in the list. Counts the first row's cells when left out. */
  findInNextRowFn?: (list: HTMLElement, index: number, direction: Direction) => number
}

/** A list of photos, one of which the keyboard acts on. Arrows and clicks move that focus. */
export function usePhotoList(photoIds: readonly string[], ports: PhotoListPorts) {
  const { initialId, startId, findInNextRowFn = countToNextRow } = ports
  const listRef = useRef<HTMLUListElement>(null)
  const { focusedId, focus, move } = useFocus(photoIds, initialId)
  useFocusOnChange(startId, focus)

  return {
    listRef,
    focusedId,
    focus,
    arrowShortcuts: buildArrowShortcuts(move, (index, direction) =>
      listRef.current ? findInNextRowFn(listRef.current, index, direction) : index,
    ),
    buildClickHandler: (onPhotoClick: PhotoClickHandler) => (event: MouseEvent) =>
      readClick(event, (photoId, action, isShifted) => {
        focus(photoId)
        onPhotoClick(photoId, action, isShifted)
      }),
  }
}

function useFocusOnChange(startId: string | null, focusFn: (photoId: string) => void) {
  const lastStartId = useRef(startId)
  useEffect(() => {
    if (startId !== null && startId !== lastStartId.current) focusFn(startId)
    lastStartId.current = startId
  }, [startId])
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
    move: (findNextFn: FindNext) => {
      if (index >= 0) focusAt(findNextFn(index))
    },
  }
}

type FindNext = (index: number) => number

function buildArrowShortcuts(
  moveFn: (findNextFn: FindNext) => void,
  findInNextRowFn: (index: number, direction: Direction) => number,
): readonly Shortcut[] {
  return [
    new Shortcut('Move the focus', {
      ArrowLeft: () => moveFn((index) => index - 1),
      ArrowRight: () => moveFn((index) => index + 1),
      ArrowUp: () => moveFn((index) => findInNextRowFn(index, -1)),
      ArrowDown: () => moveFn((index) => findInNextRowFn(index, 1)),
    }),
  ]
}

/** The browser chooses how many cells fit in a row, so the first row is counted. */
function countToNextRow(list: HTMLElement, index: number, direction: Direction): number {
  const cells = [...list.children] as HTMLElement[]
  const columnCount = cells.filter(({ offsetTop }) => offsetTop === cells[0].offsetTop).length
  return index + direction * columnCount
}

/** Passes on which photo was clicked, on which of its buttons, and whether with Shift. */
function readClick(event: MouseEvent, onPhotoClick: PhotoClickHandler): void {
  const target = event.target as Element
  const photoId = findPhotoId(target)
  const action = target.closest<HTMLElement>('[data-action]')?.dataset.action
  if (photoId) onPhotoClick(photoId, action, event.shiftKey)
}

/** The photo whose cell holds the element. Null when it is in none. */
export function findPhotoId(element: Element): string | null {
  return element.closest<HTMLElement>('[data-photo-id]')?.dataset.photoId ?? null
}

import { type MouseEvent, type RefObject, useMemo, useRef, useState } from 'react'
import { type CullState, DEFAULT_GAP_SECONDS } from '../../culling'
import type { CullSession } from '../session/cull-session'
import { GridActions } from './grid-actions'
import { usePhotoFocus } from './use-photo-focus'
import { usePhotoSelection } from './use-photo-selection'
import { useShortcuts } from './use-shortcuts'

/** What the album grid does with keys and clicks. */
export function useAlbumGrid(session: CullSession) {
  const listRef = useRef<HTMLUListElement>(null)
  const [gapText, setGapText] = useState(String(DEFAULT_GAP_SECONDS))
  const focus = useGridFocus(session.state, listRef)
  const selection = usePhotoSelection()
  const actions = new GridActions(session, selection, gapText)
  useShortcuts({ ...focus.arrowShortcuts, ...actions.buildShortcuts(focus.focusedId) })
  const handleClick = (event: MouseEvent) => {
    const { photoId, action } = readClick(event.target as Element)
    if (!photoId) return
    focus.focus(photoId)
    actions.handleClick(photoId, action)
  }
  return { listRef, gapText, setGapText, focus, selection, actions, handleClick }
}

function useGridFocus(state: CullState, listRef: RefObject<HTMLUListElement | null>) {
  const photoIds = useMemo(() => state.album.photos.map(({ id }) => id), [state.album.photos])
  const startId = state.getCurrentGroup()?.photoIds[0] ?? null
  return usePhotoFocus(photoIds, startId, () => countColumns(listRef.current))
}

function readClick(target: Element) {
  return {
    photoId: target.closest<HTMLElement>('[data-photo-id]')?.dataset.photoId,
    action: target.closest<HTMLElement>('[data-action]')?.dataset.action,
  }
}

/** The browser chooses how many cells fit in a row, so the first row is counted. */
function countColumns(list: HTMLUListElement | null): number {
  const cells = [...(list?.children ?? [])] as HTMLElement[]
  return cells.filter(({ offsetTop }) => offsetTop === cells[0].offsetTop).length
}

import { type RefObject, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { DrawnPhotos } from './drawn-photos'
import type { GridListing } from './grid-listing'
import type { GridPlace } from './grid-place'
import { GridScreen } from './grid-screen'
import { GridScroller } from './grid-scroller'

type ScrollerAction = 'settle' | 'follow'

/** Which photos to draw, kept up to date as the page scrolls, resizes and renders. */
export function useDrawnPhotos(
  listRef: RefObject<HTMLUListElement | null>,
  listing: GridListing,
  focusedId: string | null,
  /** Used once, for where the grid first shows. */
  returnPlace: GridPlace | null,
): DrawnPhotos {
  const [drawn, setDrawn] = useState(DrawnPhotos.NONE)
  const [scroller] = useState(() => new GridScroller(returnPlace))

  useEveryChange(listRef, (list, action) => {
    // The page only scrolls as far as it reaches, so new rows are drawn before settling.
    const screen = GridScreen.measure(list, listing)
    const next = screen.rows.equals(drawn.rows)
      ? scroller[action](list, listing, focusedId)
      : screen.findDrawn()
    if (!next.equals(drawn)) setDrawn(next)
  })

  return drawn
}

/** Settles after every render and resize, and follows every scroll. */
function useEveryChange(
  listRef: RefObject<HTMLUListElement | null>,
  drawFn: (list: HTMLElement, action: ScrollerAction) => void,
) {
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    drawFn(list, 'settle')
    return listenToWindow((action) => drawFn(list, action))
  })
}

/** React would draw too late for the frame that shows the scroll, so each event draws at once. */
function listenToWindow(drawFn: (action: ScrollerAction) => void): () => void {
  const handleScroll = () => flushSync(() => drawFn('follow'))
  const handleResize = () => flushSync(() => drawFn('settle'))
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('resize', handleResize)
  return () => {
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleResize)
  }
}

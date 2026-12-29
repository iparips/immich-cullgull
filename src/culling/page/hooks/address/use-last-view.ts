import { useLayoutEffect, useRef } from 'react'
import type { AddressedView } from '../../address/view-finder'
import type { LastView } from '../use-grid-place'

const NOTHING_SHOWN: LastView = { viewedId: null, comparedIds: [], keepsSelection: false }

/** What last showed outside the grid, for the grid to start from. */
export function useLastView(view: AddressedView, step: number): LastView {
  const lastRef = useRef({ step: -1, lastView: NOTHING_SHOWN })
  useLayoutEffect(() => {
    // A group counts as it opened, with the photos taken out of it since.
    if (view.kind === 'group' && lastRef.current.step === step) return
    const lastView = buildLastView(view)
    if (lastView) lastRef.current = { step, lastView }
  })
  return lastRef.current.lastView
}

/** Null for the grid, and with nothing to show. */
function buildLastView(view: AddressedView): LastView | null {
  switch (view.kind) {
    case 'photo':
      return { viewedId: view.photo.id, comparedIds: [], keepsSelection: true }
    case 'group':
      return { viewedId: null, comparedIds: view.group.photoIds, keepsSelection: false }
    case 'compare':
      return { viewedId: null, comparedIds: view.photoIds, keepsSelection: false }
    case 'weekly-picks': {
      const comparedIds = view.screenshots.map(({ id }) => id)
      return { viewedId: null, comparedIds, keepsSelection: true }
    }
    default:
      return null
  }
}

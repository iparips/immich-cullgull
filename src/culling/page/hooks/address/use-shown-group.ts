import { useEffect } from 'react'
import type { AddressedView } from '../../address/view-finder'
import type { CullSession } from '../../session/cull-session'

/** Keeps the group on screen selected, for when the grid shows again. */
export function useShownGroup(session: CullSession, view: AddressedView): void {
  const { state, isMoving } = session
  const shownId = view.kind === 'group' ? view.group.id : null
  const isSelected = state.getCurrentGroup()?.id === shownId

  useEffect(() => {
    // The session ignores every change while photos move.
    if (shownId === null || isSelected || isMoving) return
    session.update((now) => now.selectGroup(shownId))
  }, [shownId, isSelected, isMoving])
}

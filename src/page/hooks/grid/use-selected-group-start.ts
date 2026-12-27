import { useState } from 'react'
import type { CullSession } from '../../session/cull-session'

/** The first photo of the group last selected by the user, or null when none was. */
export function useSelectedGroupStart({ state }: CullSession): string | null {
  const { album } = state
  const start = state.getCurrentGroup()?.photoIds[0] ?? null
  const [last, setLast] = useState({ album, start, chosenStart: start })
  if (last.album === album && last.start === start) return last.chosenStart
  // Only a move or closing a group changes the album too, and then the session selects the next.
  const chosenStart = last.album === album ? start : last.chosenStart
  setLast({ album, start, chosenStart })
  return chosenStart
}

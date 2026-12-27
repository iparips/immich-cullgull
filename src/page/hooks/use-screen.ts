import { useEffect, useState } from 'react'
import type { CullSession } from '../session/cull-session'

type Screen = 'grid' | 'compare' | 'review'

/** Which view of the album shows. Comparing ends with the last group. */
export function useScreen(session: CullSession) {
  const [screen, setScreen] = useState<Screen>('grid')
  const group = session.state.getCurrentGroup()
  const hasGroup = group !== null

  useEffect(() => {
    if (!hasGroup) setScreen((current) => (current === 'compare' ? 'grid' : current))
  }, [hasGroup])

  return { screen, setScreen, group }
}

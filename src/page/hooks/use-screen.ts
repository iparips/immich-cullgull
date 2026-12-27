import { useEffect, useState } from 'react'
import type { CullSession } from '../session/cull-session'

type Screen = 'grid' | 'compare' | 'review' | 'photo'

/** Which view of the album shows. Comparing ends with the last group. */
export function useScreen(session: CullSession) {
  const [screen, setScreen] = useState<Screen>('grid')
  const [viewedId, setViewedId] = useState<string | null>(null)
  const group = session.state.getCurrentGroup()
  const hasGroup = group !== null

  useEffect(() => {
    if (!hasGroup) setScreen((current) => (current === 'compare' ? 'grid' : current))
  }, [hasGroup])

  const show = (next: Exclude<Screen, 'photo'>) => {
    setScreen(next)
    // Going back to the grid keeps it, so that the grid starts at the photo just viewed.
    if (next !== 'grid') setViewedId(null)
  }
  const showPhoto = (photoId: string) => {
    setScreen('photo')
    setViewedId(photoId)
  }
  return { screen, show, showPhoto, group, viewedId }
}

import { useEffect, useState } from 'react'

const RELEASES = ['pointerup', 'pointercancel'] as const

/** Whether a mouse button, or a finger, is down anywhere in the window. */
export function usePointerHeld(): boolean {
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    const closing = new AbortController()
    // Before any element can stop the event.
    const options = { capture: true, signal: closing.signal }
    window.addEventListener('pointerdown', () => setIsHeld(true), options)
    RELEASES.forEach((type) => window.addEventListener(type, () => setIsHeld(false), options))
    // The browser may never tell of a release.
    const checkMove = ({ buttons }: PointerEvent) => {
      if (buttons === 0) setIsHeld(false)
    }
    window.addEventListener('pointermove', checkMove, options)
    return () => closing.abort()
  }, [])

  return isHeld
}

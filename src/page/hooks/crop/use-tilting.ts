import { useEffect, useState } from 'react'
import { usePointerHeld } from './use-pointer-held'

const SHOWN_MS = 1000

/** True from when the tilt changes until it has rested, with no button held, for one second. */
export function useTilting(tilt: number): boolean {
  const [lastTilt, setLastTilt] = useState(tilt)
  const [isTilting, setIsTilting] = useState(false)
  const isHeld = usePointerHeld()
  // While rendering, so that the finer grid shows with the first change.
  if (tilt !== lastTilt) {
    setLastTilt(tilt)
    setIsTilting(true)
  }

  useEffect(() => {
    if (!isTilting || isHeld) return
    const timer = setTimeout(() => setIsTilting(false), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [tilt, isTilting, isHeld])

  return isTilting
}

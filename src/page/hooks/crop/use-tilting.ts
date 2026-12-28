import { useEffect, useState } from 'react'

const SHOWN_MS = 1000

/** True for one second after the tilt changes. */
export function useTilting(tilt: number): boolean {
  const [lastTilt, setLastTilt] = useState(tilt)
  const [isTilting, setIsTilting] = useState(false)
  // While rendering, so that the finer grid shows with the first change.
  if (tilt !== lastTilt) {
    setLastTilt(tilt)
    setIsTilting(true)
  }

  useEffect(() => {
    if (!isTilting) return
    const timer = setTimeout(() => setIsTilting(false), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [tilt, isTilting])

  return isTilting
}

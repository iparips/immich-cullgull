import { useEffect, useState } from 'react'

export const PHOTOS_PER_STEP = 500

/**
 * How many of a long list to draw. It grows a step at a time until all are drawn, since drawing
 * tens of thousands at once freezes the browser.
 */
export function useGrowingCount(total: number): number {
  const [count, setCount] = useState(PHOTOS_PER_STEP)

  useEffect(() => {
    if (count >= total) return
    const timer = setTimeout(() => setCount(count + PHOTOS_PER_STEP))
    return () => clearTimeout(timer)
  }, [count, total])

  return count
}

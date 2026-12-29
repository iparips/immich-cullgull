import { useState } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'

/** Which screenshot fills its column. Null for none, and once that one is excluded. */
export function useLargeScreenshot(screenshots: readonly Photo[]) {
  const [pressedId, setLargeId] = useState<string | null>(null)
  const largeId = screenshots.find(({ id }) => id === pressedId)?.id ?? null
  return { largeId, setLargeId }
}

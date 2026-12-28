import { useState } from 'react'
import { Shortcut } from '../shortcuts/shortcut'

/** Whether all but the frame is black, and the key that switches it. */
export function useLightsOut(): { isLightsOut: boolean; shortcut: Shortcut } {
  const [isLightsOut, setLightsOut] = useState(false)
  const shortcut = new Shortcut('Black out what the crop cuts off', {
    l: () => setLightsOut((isOut) => !isOut),
  })
  return { isLightsOut, shortcut }
}

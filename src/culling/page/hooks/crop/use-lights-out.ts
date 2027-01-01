import { useState } from 'react'
import { Shortcut } from '../../../../shared/keyboard'

export interface LightsOut {
  isLightsOut: boolean
  toggle: () => void
  shortcut: Shortcut
}

/** Whether all but the frame is black, and what switches it. */
export function useLightsOut(): LightsOut {
  const [isLightsOut, setLightsOut] = useState(false)
  const toggle = () => setLightsOut((isOut) => !isOut)
  const shortcut = new Shortcut('Black out what the crop cuts off', { l: toggle })
  return { isLightsOut, toggle, shortcut }
}

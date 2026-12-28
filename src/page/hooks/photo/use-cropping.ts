import { useState } from 'react'

/** Whether the crop tool is open on the photo. */
export function useCropping(): { isCropping: boolean; open: () => void; close: () => void } {
  const [isCropping, setIsCropping] = useState(false)
  return { isCropping, open: () => setIsCropping(true), close: () => setIsCropping(false) }
}

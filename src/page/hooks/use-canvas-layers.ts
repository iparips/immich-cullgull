import { useEffect, useRef } from 'react'
import type { DecodedPhoto } from '../../compare'

/** Puts an opened photo's own canvases into the element, since copying them would double the memory. */
export function useCanvasLayers(decoded: DecodedPhoto | null) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.replaceChildren(...(decoded ? [decoded.half, decoded.full] : []))
  }, [decoded])
  return ref
}

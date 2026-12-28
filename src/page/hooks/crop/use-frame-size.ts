import { type RefObject, useLayoutEffect, useState } from 'react'
import type { PictureSize } from '../../../wire/models/crops/crop-start'

/** How much of the area the frame may take, so that some of the photo shows around it. */
const FRAME_SHARE = 0.9

/** The largest frame of the shape for the area. Has no size until the area is measured. */
export function useFrameSize(area: RefObject<HTMLElement | null>, aspect: number): PictureSize {
  const [{ width, height }, setAreaSize] = useState<PictureSize>({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const element = area.current
    if (!element) return
    const measure = () => setAreaSize(element.getBoundingClientRect())
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [area])

  const frameWidth = Math.min(width, height * aspect) * FRAME_SHARE
  return { width: frameWidth, height: frameWidth / aspect }
}

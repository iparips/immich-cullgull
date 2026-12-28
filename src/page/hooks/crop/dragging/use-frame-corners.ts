import { useState } from 'react'
import type { PictureSize } from '../../../../wire/models/crops/crop-start'
import type { CropStagePorts } from '../use-crop-stage'
import { type FrameCorner, FrameResizer } from './frame-resizer'
import { ResizeDrag, type Resizing } from './resize-drag'
import { useDrag } from './use-drag'

export interface FrameCornersPorts extends CropStagePorts {
  /** The frame on the screen, centred in the area. */
  frameSize: PictureSize
}

/** Dragging a corner resizes the frame. */
export function useFrameCorners(ports: FrameCornersPorts) {
  const { start, draft, onChange, frameSize } = ports
  const [resizing, setResizing] = useState<Resizing | null>(null)
  const buildPressHandler = useDrag()
  const resizer = new FrameResizer(draft, start.size, frameSize)
  return {
    box: buildBox(frameSize, resizing),
    isResizing: resizing !== null,
    buildResizeHandler: (corner: FrameCorner) =>
      buildPressHandler((from) => new ResizeDrag({ corner, from }, resizer, setResizing, onChange)),
  }
}

/** The size, and how far its centre lies from the area's. */
function buildBox({ width, height }: PictureSize, resizing: Resizing | null) {
  if (!resizing) return { width, height, x: 0, y: 0 }
  const { corner, factor } = resizing
  return {
    width: width * factor,
    height: height * factor,
    x: (corner.x * width * (factor - 1)) / 2,
    y: (corner.y * height * (factor - 1)) / 2,
  }
}

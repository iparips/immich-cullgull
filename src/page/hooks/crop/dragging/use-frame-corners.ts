import { type RefObject, useState } from 'react'
import type { PictureSize } from '../../../../wire/models/crops/crop-start'
import type { CropStagePorts } from '../use-crop-stage'
import { type FrameCorner, FrameResizer } from './frame-resizer'
import { ResizeDrag, type Resizing } from './resize-drag'
import { TiltDrag } from './tilt-drag'
import { type PointerPlace, useDrag } from './use-drag'

export interface FrameCornersPorts extends CropStagePorts {
  areaRef: RefObject<HTMLElement | null>
  /** The frame on the screen, centred in the area. */
  frameSize: PictureSize
}

/** Dragging a corner resizes the frame, and dragging from just outside one tilts the photo. */
export function useFrameCorners(ports: FrameCornersPorts) {
  const { start, draft, onChange, areaRef, frameSize } = ports
  const [resizing, setResizing] = useState<Resizing | null>(null)
  const buildDragHandlers = useDrag()
  const resizer = new FrameResizer(draft, start.size, frameSize)
  return {
    box: buildBox(frameSize, resizing),
    isResizing: resizing !== null,
    buildResizeHandlers: (corner: FrameCorner) =>
      buildDragHandlers((from) => new ResizeDrag({ corner, from }, resizer, setResizing, onChange)),
    tiltHandlers: buildDragHandlers(
      (from) => new TiltDrag(findCentre(areaRef.current), from, draft.frame.tilt, onChange),
    ),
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

function findCentre(area: HTMLElement | null): PointerPlace {
  const { left, top, width, height } = area?.getBoundingClientRect() ?? new DOMRect()
  return { x: left + width / 2, y: top + height / 2 }
}

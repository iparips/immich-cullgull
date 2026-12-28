import type { MouseEvent, PointerEvent, RefObject, TouchEvent } from 'react'
import type { PictureSize } from '../../../../wire/models/crops/crop-start'
import type { CropStagePorts } from '../use-crop-stage'
import type { PointerPlace } from './drag-tracker'
import { TiltDrag } from './tilt-drag'
import { useDrag } from './use-drag'

interface OutsideTiltPorts extends Pick<CropStagePorts, 'draft' | 'onChange'> {
  areaRef: RefObject<HTMLElement | null>
  /** The frame on the screen, centred in the area. */
  frameSize: PictureSize
}

type Press = Pick<Touch, 'clientX' | 'clientY'>

/** The area's handlers. Dragging from anywhere outside the frame tilts the photo. */
export function useOutsideTilt({ draft, onChange, areaRef, frameSize }: OutsideTiltPorts) {
  const buildPressHandler = useDrag()
  const startTilting = buildPressHandler(
    (from) => new TiltDrag(findCentre(areaRef.current), from, draft.frame.tilt, onChange),
  )
  const isOutside = (press: Press) => isBeyond(press, findCentre(areaRef.current), frameSize)
  return {
    onPointerDown: (event: PointerEvent) => {
      if (isOutside(event)) startTilting(event)
    },
    // react-easy-crop would move the photo with the same drag.
    onMouseDownCapture: (event: MouseEvent) => {
      if (isOutside(event)) event.stopPropagation()
    },
    onTouchStartCapture: (event: TouchEvent) => {
      if (isOutside(event.touches[0])) event.stopPropagation()
    },
  }
}

function isBeyond({ clientX, clientY }: Press, { x, y }: PointerPlace, frame: PictureSize) {
  return Math.abs(clientX - x) > frame.width / 2 || Math.abs(clientY - y) > frame.height / 2
}

function findCentre(area: HTMLElement | null): PointerPlace {
  const { left, top, width, height } = area?.getBoundingClientRect() ?? new DOMRect()
  return { x: left + width / 2, y: top + height / 2 }
}

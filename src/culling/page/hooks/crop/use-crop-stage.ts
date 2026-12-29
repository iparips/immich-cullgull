import { useRef, useState } from 'react'
import type { CropFrame } from '../../../cropping'
import type { CropStart, PictureSize } from '../../../wire/models/crops/crop-start'
import type { ChangeDraftFn } from './crop-actions'
import type { CropDraft } from './crop-draft'
import { CropPlacement, type Point } from './crop-placement'
import { useFrameSize } from './use-frame-size'
import { useTilting } from './use-tilting'

export interface CropStagePorts {
  start: CropStart
  draft: CropDraft
  onChange: (changeDraftFn: ChangeDraftFn) => void
}

/** Where react-easy-crop shows the photo, and what its drags and zooms do to the draft. */
export function useCropStage({ start, draft, onChange }: CropStagePorts) {
  const areaRef = useRef<HTMLDivElement>(null)
  const frameSize = useFrameSize(areaRef, draft.frame.aspect)
  // Until the image has loaded, any size will do.
  const [media, setMedia] = useState<PictureSize>({ width: 0, height: 0 })
  const isLoaded = media.width > 0
  const placement = new CropPlacement(start, isLoaded ? media : start.size, frameSize)
  const gestures = useCropGestures(placement, draft.frame, onChange)
  const isTilting = useTilting(draft.frame.tilt)
  const placed = placement.place(draft)
  return { areaRef, frameSize, isLoaded, setMedia, placed, gestures, isTilting }
}

function useCropGestures(
  placement: CropPlacement,
  frame: CropFrame,
  onChange: CropStagePorts['onChange'],
) {
  const lastCrop = useRef<Point>({ x: 0, y: 0 })
  return {
    onCropChange: (crop: Point) => {
      lastCrop.current = crop
      onChange((shown) => shown.setFrame(placement.drag(frame, crop)))
    },
    // Always just after onCropChange, whose frame is held to the photo's edge at the old zoom.
    onZoomChange: (zoom: number) =>
      onChange((shown) => shown.setFrame(placement.zoom(frame, lastCrop.current, zoom))),
  }
}

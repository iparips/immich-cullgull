export interface PictureSize {
  width: number
  height: number
}

/** Whole pixels, from the top left corner. */
export interface PixelArea extends PictureSize {
  x: number
  y: number
}

/** A flip from left to right, and then a turn clockwise. */
export interface Turn {
  isMirrored: boolean
  degrees: 0 | 90 | 180 | 270
}

/** In pixels of the photo after its turn and before its tilt. */
export interface CropFrameValues extends PictureSize {
  centreX: number
  centreY: number
  /** Degrees clockwise. */
  tilt: number
}

export interface CropStart {
  /** Of the whole photo, after its turn. */
  size: PictureSize
  turn: Turn
  /** Null when the photo has no crop. */
  savedFrame: CropFrameValues | null
  isLivePhoto: boolean
}

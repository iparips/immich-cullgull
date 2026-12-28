import type { CropStart } from '../wire/models/crops/crop-start'

/** How the crop of a landscape photo without edits starts. */
export function aCropStart(fields: Partial<CropStart> = {}): CropStart {
  return {
    size: { width: 4000, height: 3000 },
    turn: { isMirrored: false, degrees: 0 },
    savedFrame: null,
    isLivePhoto: false,
    ...fields,
  }
}

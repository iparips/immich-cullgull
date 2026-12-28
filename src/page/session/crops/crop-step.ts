import type { CullAlbum } from '../../../culling'
import type { CropUndoRequest } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { PhotoMark } from '../../../wire/models/photo-mark'

/** One saved crop, and what takes it back. */
export class CropStep {
  /** photoId is the photo's ID since the crop. */
  constructor(
    readonly photoId: string,
    readonly request: CropUndoRequest,
    readonly frame: CropFrameValues,
  ) {}

  /** The original's mark, or the photo's own after an edit. */
  getMarkAfterUndo(album: CullAlbum): PhotoMark {
    return this.request.kind === 'replacement'
      ? this.request.original.mark
      : album.getMark(this.photoId)
  }
}

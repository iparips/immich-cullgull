import type { CullAlbum } from '../../../culling'
import type { CropUndoRequest } from '../../../wire/models/crops/crop-requests'
import type { PhotoMark } from '../../../wire/models/photo-mark'

/** One saved crop, and what takes it back. */
export class CropStep {
  /** photoId is the photo's ID since the crop. */
  constructor(
    readonly photoId: string,
    readonly request: CropUndoRequest,
  ) {}

  getMarkAfterUndo(album: CullAlbum): PhotoMark {
    return album.getMark(this.photoId)
  }
}

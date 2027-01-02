import type { UploadFile } from '../../pixelfed/posts/models/upload-file'
import type { PlannedPhoto } from './planned-photo'

export class PreparedFile {
  constructor(
    readonly photo: PlannedPhoto,
    readonly upload: UploadFile,
  ) {}
}

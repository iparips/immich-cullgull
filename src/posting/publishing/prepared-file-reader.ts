import type { PreparedPhotoReader } from '../photos'
import { UploadFile } from '../pixelfed/posts/models/upload-file'
import type { PlannedPhoto } from './models/planned-photo'
import { PreparedFile } from './models/prepared-file'

/**
 * Reads every file of a post into memory, so that none can go missing once the sending begins.
 *
 * Externals:
 * - Immich API: reads
 * - Prepared pictures folder: reads, writes
 */
export class PreparedFileReader {
  constructor(private readonly preparedReader: PreparedPhotoReader) {}

  /** In order. Throws what PreparedPhotoReader.read throws. */
  readFiles(photos: readonly PlannedPhoto[]): Promise<PreparedFile[]> {
    return Promise.all(
      photos.map(async (photo, index) => {
        const bytes = await this.preparedReader.read(photo.found, photo.maxBytes)
        const upload = new UploadFile(`photo-${index + 1}.jpg`, bytes, photo.content.altText)
        return new PreparedFile(photo, upload)
      }),
    )
  }
}

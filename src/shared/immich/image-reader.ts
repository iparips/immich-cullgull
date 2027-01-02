import type { ImageSize } from '../wire/models/image-size'
import type { ImmichRequestSender } from './immich-request-sender'

const IMMICH_SIZES: Record<ImageSize, string> = {
  thumbnail: 'thumbnail',
  preview: 'preview',
  'full-size': 'fullsize',
}

/**
 * Reads a photo's picture from Immich in one of its sizes.
 *
 * Externals:
 * - Immich API: reads
 */
export class ImageReader {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Sending edited=true for an unedited photo makes Immich skip the original. */
  readImage(
    photoId: string,
    size: ImageSize,
    isEdited: boolean,
    signal: AbortSignal,
  ): Promise<Response> {
    const query = new URLSearchParams({ size: IMMICH_SIZES[size] })
    if (isEdited) query.set('edited', 'true')
    return this.sender.fetchImage(`/api/assets/${photoId}/thumbnail?${query}`, signal)
  }
}

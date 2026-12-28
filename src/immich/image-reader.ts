import type { ImageSize } from '../wire/models/image-size'
import type { ImmichRequestSender } from './immich-request-sender'

const IMMICH_SIZES: Record<ImageSize, string> = {
  thumbnail: 'thumbnail',
  preview: 'preview',
  'full-size': 'fullsize',
}

export class ImageReader {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Null when Immich has no full-size picture of the whole photo, which it never says itself. */
  async readWholePicture(photoId: string, isEdited: boolean): Promise<ArrayBuffer | null> {
    const { signal } = new AbortController()
    const answer = await this.readImage(photoId, 'full-size', false, signal)
    const { pathname, searchParams } = new URL(answer.url)
    if (searchParams.get('size') === 'preview') return null
    if (pathname.endsWith('/original') || !isEdited) return answer.arrayBuffer()
    const cropped = await this.readImage(photoId, 'full-size', true, signal)
    return ImageReader.isSamePicture(answer, cropped) ? null : answer.arrayBuffer()
  }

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

  /** True without an ETag too, since a photo cropped twice is worse than a crop refused. */
  private static isSamePicture(one: Response, other: Response): boolean {
    const [tag, otherTag] = [one, other].map(({ headers }) => headers.get('etag'))
    return tag === null || otherTag === null || tag === otherTag
  }
}

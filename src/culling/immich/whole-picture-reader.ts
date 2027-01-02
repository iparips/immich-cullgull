import type { ImageReader } from '../../shared/immich'

/**
 * Reads a photo's full-size picture as it was before any crop.
 *
 * Externals:
 * - Immich API: reads
 */
export class WholePictureReader {
  constructor(private readonly imageReader: ImageReader) {}

  /** Null when Immich has no full-size picture of the whole photo, which it never says itself. */
  async readWholePicture(photoId: string, isEdited: boolean): Promise<ArrayBuffer | null> {
    const { signal } = new AbortController()
    const answer = await this.imageReader.readImage(photoId, 'full-size', false, signal)
    const { pathname, searchParams } = new URL(answer.url)
    if (searchParams.get('size') === 'preview') return null
    if (pathname.endsWith('/original') || !isEdited) return answer.arrayBuffer()
    const cropped = await this.imageReader.readImage(photoId, 'full-size', true, signal)
    return WholePictureReader.isSamePicture(answer, cropped) ? null : answer.arrayBuffer()
  }

  /** True without an ETag too, since a photo cropped twice is worse than a crop refused. */
  private static isSamePicture(one: Response, other: Response): boolean {
    const [tag, otherTag] = [one, other].map(({ headers }) => headers.get('etag'))
    return tag === null || otherTag === null || tag === otherTag
  }
}

import type { ImageSize } from '../../../shared/wire/models/image-size'
import { PostingRefusal } from '../../models/posting-refusal'
import type { PostServices } from './post-services'
import type { PostingRoute } from './posting-route'

const NOT_FOUND = 404
const HEADERS_PASSED_ON = ['content-type', 'cache-control']

/**
 * Answers requests for the picture of any photo of the album, as Immich has it.
 *
 * Externals:
 * - Immich API: reads
 * - Posting database: reads
 */
export class AlbumPhotoController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'GET',
      path: /^\/api\/album-photos\/([^/]+)\/(thumbnail|preview)$/,
      answerFn: (request, [assetId, size]) => this.readPicture(request, assetId, size as ImageSize),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private async readPicture(
    { signal }: Request,
    assetId: string,
    size: ImageSize,
  ): Promise<Response> {
    const photo = this.services.albumPhotos.findPhoto(assetId)
    if (photo === null) {
      return Response.json({ message: PostingRefusal.notHere().message }, { status: NOT_FOUND })
    }
    const { imageReader } = this.services
    const picture = await imageReader.readImage(photo.id, size, photo.isEdited, signal)
    const headers = [...picture.headers].filter(([name]) => HEADERS_PASSED_ON.includes(name))
    return new Response(picture.body, { headers })
  }
}

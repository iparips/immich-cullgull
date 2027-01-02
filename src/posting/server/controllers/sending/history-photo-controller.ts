import type { Upload } from '../../../deliveries/models/upload'
import { PostingRefusal } from '../../../models/posting-refusal'
import type { PostServices } from '../post-services'
import type { PostingRoute } from '../posting-route'

const NOT_FOUND = 404
const HEADERS_PASSED_ON = ['content-type', 'cache-control']

/**
 * Answers requests for the pictures of a published post, as Immich has them.
 *
 * Externals:
 * - Immich API: reads
 * - Posting database: reads
 */
export class HistoryPhotoController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'GET',
      path: /^\/api\/history\/(\d+)\/photos\/(\d+)$/,
      answerFn: (request, [postId, position]) =>
        this.readPicture(request, Number(postId), Number(position)),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private async readPicture(
    { signal }: Request,
    postId: number,
    position: number,
  ): Promise<Response> {
    const upload = this.findUpload(postId, position)
    if (upload === null) {
      return Response.json({ message: PostingRefusal.notHere().message }, { status: NOT_FOUND })
    }
    const { assetId, isEdited } = upload
    const picture = await this.services.imageReader.readImage(assetId, 'preview', isEdited, signal)
    const headers = [...picture.headers].filter(([name]) => HEADERS_PASSED_ON.includes(name))
    return new Response(picture.body, { headers })
  }

  /** Of the attempt that made the post. Null when it is not published, or has no such photo. */
  private findUpload(postId: number, position: number): Upload | null {
    const delivery = this.services.deliveries.findDelivery(postId)
    const attempt = delivery?.attempts.find(({ id }) => id === delivery.published?.attemptId)
    return attempt?.uploads.find((upload) => upload.position === position) ?? null
  }
}

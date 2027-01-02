import { PostingRefusal } from '../../models/posting-refusal'
import { PhotoFileName } from './photo-file-name'
import type { PostServices } from './post-services'
import type { PostingRoute } from './posting-route'

const NOT_FOUND = 404

/**
 * Answers requests for each photo as it is sent.
 *
 * Externals:
 * - Immich API: reads
 * - Posting database: reads
 * - Prepared pictures folder: reads, writes
 */
export class PhotoController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'GET',
      path: /^\/api\/photos\/([^/]+)$/,
      answerFn: (_, [preparedKey]) => this.readPhoto(preparedKey),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private async readPhoto(preparedKey: string): Promise<Response> {
    const photo = this.services.viewReader.findPhoto(preparedKey)
    if (photo === null) {
      return Response.json({ message: PostingRefusal.notHere().message }, { status: NOT_FOUND })
    }
    const jpeg = await this.services.preparedReader.read(photo.found, photo.maxBytes)
    const fileName = PhotoFileName.build(photo.groupName, photo.position)
    return new Response(new Uint8Array(jpeg), {
      headers: {
        'content-type': 'image/jpeg',
        'content-disposition': `inline; filename="${fileName}"`,
        // The key names the content, so the file under it never changes.
        'cache-control': 'private, max-age=31536000, immutable',
      },
    })
  }
}

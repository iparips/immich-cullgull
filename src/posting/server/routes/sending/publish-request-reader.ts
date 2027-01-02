import { BadRequest } from '../../../../shared/server'
import { ConfirmedPost } from '../../../publishing/models/confirmed-post'
import { ContentPhoto } from '../../../publishing/models/content-photo'
import { PostContent } from '../../../publishing/models/post-content'
import type { PublishRequest } from '../../../wire/models/publish-request'
import { RequestTexts } from '../request-texts'

const PHOTO_FIELDS = ['assetId', 'altText', 'preparedKey'] as const

type PhotoInRequest = PublishRequest['photos'][number]

export class PublishRequestReader {
  /** Throws BadRequest when a field is missing or is not text. */
  static async read(request: Request): Promise<ConfirmedPost> {
    // A body can be read once.
    const { username, server, caption } = await RequestTexts.read(
      request.clone(),
      'username',
      'server',
      'caption',
    )
    const { photos } = (await request.json()) as { photos?: unknown }
    if (!Array.isArray(photos) || !photos.every((photo) => PublishRequestReader.isPhoto(photo))) {
      throw new BadRequest('The request has no photos.')
    }
    const content = new PostContent(
      caption,
      photos.map(
        ({ assetId, altText, preparedKey }) => new ContentPhoto(assetId, altText, preparedKey),
      ),
    )
    return new ConfirmedPost(username, server, content)
  }

  private static isPhoto(photo: unknown): photo is PhotoInRequest {
    const fields = photo as Partial<PhotoInRequest> | null
    return PHOTO_FIELDS.every((name) => typeof fields?.[name] === 'string')
  }
}

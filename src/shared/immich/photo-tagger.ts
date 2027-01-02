import type { ImmichRequestSender } from './immich-request-sender'
import { TagChange } from './models/tag-change'

type PhotoAnswer = { id: string; success: true } | { id: string; success: false; error: string }

/**
 * Changes which photos have a tag, known by its ID.
 *
 * Externals:
 * - Immich API: writes
 */
export class PhotoTagger {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** The ID of the tag with that full name, which is made when there is none. */
  async createTag(tagName: string): Promise<string> {
    const [tag] = await this.sender.sendJson<{ id: string }[]>('PUT', '/api/tags', {
      tags: [tagName],
    })
    return tag.id
  }

  tagPhotos(tagId: string, photoIds: readonly string[]): Promise<TagChange> {
    return this.changeTaggedPhotos('PUT', tagId, photoIds, 'duplicate')
  }

  untagPhotos(tagId: string, photoIds: readonly string[]): Promise<TagChange> {
    return this.changeTaggedPhotos('DELETE', tagId, photoIds, 'not_found')
  }

  /** Immich answers 200 even when it refuses a photo, so the answer's body decides. */
  private async changeTaggedPhotos(
    method: 'PUT' | 'DELETE',
    tagId: string,
    photoIds: readonly string[],
    alreadyDone: string,
  ): Promise<TagChange> {
    const path = `/api/tags/${tagId}/assets`
    const answers = await this.sender.sendJson<PhotoAnswer[]>(method, path, { ids: photoIds })
    return new TagChange(
      answers.filter(({ success }) => success).map(({ id }) => id),
      answers.flatMap((answer) =>
        answer.success || answer.error === alreadyDone
          ? []
          : [{ photoId: answer.id, reason: answer.error }],
      ),
    )
  }
}

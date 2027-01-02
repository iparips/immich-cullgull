import type { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import type { PixelfedRequestSender } from '../pixelfed-request-sender'
import type { UploadFile } from './models/upload-file'
import { RemoteId } from './remote-id'

const TIMEOUT_MS = 120_000

/**
 * Sends one photo with its alt text, for a post to use later.
 *
 * Externals:
 * - Pixelfed API: writes
 */
export class MediaUploader {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /** The media ID. Throws PixelfedError when the answer has none. */
  async upload(session: PixelfedSession, file: UploadFile): Promise<string> {
    const answer = await this.sender.sendJson<{ id?: unknown }>(session, {
      method: 'POST',
      path: '/api/v2/media',
      body: MediaUploader.buildForm(file),
      timeoutMs: TIMEOUT_MS,
    })
    const mediaId = RemoteId.read(answer?.id)
    if (mediaId === null) throw PixelfedError.notPixelfed(session.server)
    return mediaId
  }

  private static buildForm({ name, bytes, altText }: UploadFile): FormData {
    const form = new FormData()
    form.append('file', new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }), name)
    if (altText.trim() !== '') form.append('description', altText)
    return form
  }
}

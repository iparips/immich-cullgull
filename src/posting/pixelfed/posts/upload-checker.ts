import type { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import type { PixelfedRequestSender } from '../pixelfed-request-sender'
import { RemoteId } from './remote-id'

const NOT_FOUND = 404

/**
 * Asks whether an upload still waits for a post.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class UploadChecker {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /**
   * False on 404: a post has it, or Pixelfed deleted it. Throws PixelfedError on any other refusal,
   * and on an answer that holds no upload.
   */
  async isUnused(session: PixelfedSession, mediaId: string): Promise<boolean> {
    const call = { method: 'GET', path: `/api/v1/media/${mediaId}` } as const
    const answer = await this.sender
      .sendJson<{ id?: unknown }>(session, call)
      .catch((error: unknown) => UploadChecker.returnNotFound(error))
    if (answer instanceof PixelfedError) return false
    if (RemoteId.read(answer?.id) === null) throw PixelfedError.notPixelfed(session.server)
    return true
  }

  private static returnNotFound(error: unknown): PixelfedError {
    if (error instanceof PixelfedError && error.status === NOT_FOUND) return error
    throw error
  }
}

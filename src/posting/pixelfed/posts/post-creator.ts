import type { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import type { PixelfedRequestSender } from '../pixelfed-request-sender'
import { AnswerLost } from './models/answer-lost'
import type { CreateOutcome } from './models/create-outcome'
import type { NewPost } from './models/new-post'
import { PostCreated } from './models/post-created'
import { PostRefused } from './models/post-refused'
import { RemotePost } from './models/remote-post'

const TIMEOUT_MS = 90_000
/** Request Timeout, and Conflict while an earlier request with the same key still runs. */
const UNCERTAIN_STATUSES = [408, 409]

/**
 * Makes the post from photos already uploaded.
 *
 * Externals:
 * - Pixelfed API: writes
 */
export class PostCreator {
  constructor(private readonly sender: PixelfedRequestSender) {}

  /** Never throws. Sends once, and never repeats. */
  create(session: PixelfedSession, post: NewPost): Promise<CreateOutcome> {
    const { caption, mediaIds, idempotencyKey } = post
    const call = {
      method: 'POST',
      path: '/api/v1/statuses',
      body: { status: caption, media_ids: mediaIds, visibility: 'public' },
      headers: { 'idempotency-key': idempotencyKey },
      timeoutMs: TIMEOUT_MS,
    } as const
    return this.sender.sendJson(session, call).then(
      (answer) => PostCreator.readAnswer(answer, session.server),
      (error: unknown) => PostCreator.readError(error),
    )
  }

  private static readAnswer(answer: unknown, server: string): CreateOutcome {
    const post = RemotePost.read(answer, server)
    return post === null ? new AnswerLost('no post in the answer') : new PostCreated(post)
  }

  private static readError(error: unknown): CreateOutcome {
    if (!(error instanceof PixelfedError) || error.status === null) {
      return new AnswerLost('no answer')
    }
    return PostCreator.isCertainRefusal(error.status)
      ? new PostRefused(error)
      : new AnswerLost(`status ${error.status}`)
  }

  private static isCertainRefusal(status: number): boolean {
    return status >= 400 && status < 500 && !UNCERTAIN_STATUSES.includes(status)
  }
}

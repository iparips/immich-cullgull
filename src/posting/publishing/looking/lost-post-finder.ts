import { AttemptFinder } from '../../deliveries'
import type { Attempt } from '../../deliveries/models/attempt'
import type { Delivery } from '../../deliveries/models/delivery'
import type { RecentPostReader, UploadChecker } from '../../pixelfed'
import type { PixelfedSession } from '../../pixelfed/models/pixelfed-session'
import type { RemotePost } from '../../pixelfed/posts/models/remote-post'
import { ErrorCause } from '../error-cause'
import { LookDoubts } from './look-doubts'
import type { LookOutcome } from './models/look-outcome'
import { LookUnsure } from './models/look-unsure'
import { PostAbsent } from './models/post-absent'
import { PostFound } from './models/post-found'

const MS_PER_MINUTE = 60_000
/** Pixelfed may still be making a post this long after the request for it. */
const LOOK_WAIT_MS = 10 * MS_PER_MINUTE
/** Pixelfed deletes an unused upload from two hours on, and then its absence proves nothing. */
const UPLOAD_PROOF_MS = 110 * MS_PER_MINUTE
/** For clocks that differ. */
const CLOCK_MARGIN_MS = 24 * 60 * MS_PER_MINUTE
const MAX_PAGES = 25

/**
 * Looks on Pixelfed for a post whose making was never confirmed.
 *
 * Externals:
 * - Pixelfed API: reads
 */
export class LostPostFinder {
  constructor(
    private readonly posts: RecentPostReader,
    private readonly uploads: UploadChecker,
    private readonly nowFn: () => number,
  ) {}

  /** Never throws. session belongs to the last attempt's account. */
  async find(delivery: Delivery, session: PixelfedSession): Promise<LookOutcome> {
    try {
      return await this.look(delivery, session, this.nowFn())
    } catch (error) {
      const doubt = LookDoubts.buildFromError(error, AttemptFinder.getLast(delivery).account)
      return new LookUnsure(doubt, ErrorCause.describe(error))
    }
  }

  private async look(
    delivery: Delivery,
    session: PixelfedSession,
    lookedAtMs: number,
  ): Promise<LookOutcome> {
    const attempt = AttemptFinder.getLast(delivery)
    const outcome = await this.searchPosts(delivery, session, null)
    if (outcome.kind !== 'absent' || attempt.createSentAt === null) return outcome
    return this.confirmAbsent(attempt, attempt.createSentAt, session, lookedAtMs)
  }

  /** Reads page after page, until the post is found or no later page could hold it. */
  private async searchPosts(
    delivery: Delivery,
    session: PixelfedSession,
    beforeId: string | null,
    pagesLeft = MAX_PAGES,
  ): Promise<LookOutcome> {
    if (pagesLeft === 0) return new LookUnsure(LookDoubts.tooManyPosts)
    const { account } = AttemptFinder.getLast(delivery)
    const page = await this.posts.readPage(session, account.id, beforeId)
    const post = page.find(({ mediaIds }) => AttemptFinder.findByMedia(delivery, mediaIds ?? []))
    if (post) return new PostFound(post)
    const oldest = page.at(-1)
    if (!oldest || LostPostFinder.isTooOld(oldest, delivery)) return new PostAbsent()
    return this.searchPosts(delivery, session, oldest.id, pagesLeft - 1)
  }

  private static isTooOld({ createdAt }: RemotePost, { attempts }: Delivery): boolean {
    if (createdAt === null) return false
    return Date.parse(createdAt) < Date.parse(attempts[0].startedAt) - CLOCK_MARGIN_MS
  }

  /** The list showed no post, which is proof only once Pixelfed is done with the request. */
  private async confirmAbsent(
    { uploads: [firstUpload] }: Attempt,
    createSentAt: string,
    session: PixelfedSession,
    lookedAtMs: number,
  ): Promise<LookOutcome> {
    const settledAtMs = Date.parse(createSentAt) + LOOK_WAIT_MS
    if (lookedAtMs < settledAtMs) return new LookUnsure(LookDoubts.buildTooSoon(settledAtMs))
    const uploadAgeMs = lookedAtMs - Date.parse(firstUpload.uploadedAt)
    if (uploadAgeMs >= UPLOAD_PROOF_MS) return new PostAbsent()
    const isUnused = await this.uploads.isUnused(session, firstUpload.mediaId)
    return isUnused ? new PostAbsent() : new LookUnsure(LookDoubts.uploadTaken)
  }
}

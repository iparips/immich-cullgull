import { AttemptFinder, type DeliveryRepository } from '../deliveries'
import { type PostCreator, ServerAddress } from '../pixelfed'
import type { NewPost } from '../pixelfed/posts/models/new-post'
import type { RemotePost } from '../pixelfed/posts/models/remote-post'
import { ErrorCause } from './failures'
import { AttemptFailure } from './models/attempt-failure'
import type { PublishJob } from './models/publish-job'
import type { PhotoSender } from './photo-sender'
import type { PublishedRecorder } from './published-recorder'
import type { PublishingLogger } from './publishing-logger'

export interface AttemptSteps {
  photoSender: PhotoSender
  creator: PostCreator
  recorder: PublishedRecorder
}

/**
 * Sends a post once. Whatever goes wrong before the final request leaves it failed, and after that
 * only a clear refusal does.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Prepared pictures folder: reads, writes
 */
export class AttemptRunner {
  constructor(
    private readonly steps: AttemptSteps,
    private readonly deliveries: DeliveryRepository,
    private readonly logger: PublishingLogger,
  ) {}

  /** Runs the delivery's last attempt. Never throws. Leaves the post published, failed or unknown. */
  async run(job: PublishJob): Promise<void> {
    this.logger.logBegun(job.delivery)
    const newPost = await this.prepareFinalRequest(job)
    if (newPost !== null) await this.createPost(job, newPost)
  }

  /** Null when the attempt failed, and so must not go on. */
  private async prepareFinalRequest(job: PublishJob): Promise<NewPost | null> {
    const { postId } = job.delivery
    try {
      const newPost = await this.steps.photoSender.send(job)
      this.deliveries.markCreateSent(postId, AttemptRunner.getAttemptId(job))
      return newPost
    } catch (error) {
      const isExplained = error instanceof AttemptFailure
      const { server } = job.session
      this.fail(job, isExplained ? error : AttemptFailure.buildFrom('create', error, server))
      return null
    }
  }

  private async createPost(job: PublishJob, newPost: NewPost): Promise<void> {
    const { server } = job.session
    const outcome = await this.steps.creator.create(job.session, newPost)
    switch (outcome.kind) {
      case 'created':
        return this.recordPublished(job, outcome.post)
      case 'refused':
        return this.fail(job, AttemptFailure.buildFrom('create', outcome.error, server))
      case 'lost': {
        const reason = `${ServerAddress.getHost(server)} did not say whether it made the post.`
        return this.doubt(job, reason, outcome.cause)
      }
    }
  }

  private async recordPublished(job: PublishJob, post: RemotePost): Promise<void> {
    try {
      await this.steps.recorder.record(job.delivery.postId, AttemptRunner.getAttemptId(job), post)
    } catch (error) {
      this.doubt(job, 'Cullgull could not save the answer.', ErrorCause.describe(error))
    }
  }

  private fail(job: PublishJob, { step, message, loggedCause, fault }: AttemptFailure): void {
    const { postId } = job.delivery
    this.logger.logFailed(postId, step, loggedCause)
    this.saveEnd(postId, () =>
      this.deliveries.markFailed(postId, AttemptRunner.getAttemptId(job), message, fault),
    )
  }

  private doubt(job: PublishJob, reason: string, loggedCause: string): void {
    const { postId } = job.delivery
    this.logger.logUnknown(postId, loggedCause)
    this.saveEnd(postId, () =>
      this.deliveries.markUnknown(postId, AttemptRunner.getAttemptId(job), {
        reason,
        checkAfter: null,
      }),
    )
  }

  /** When even this cannot be saved, the post stays publishing, and the next start makes it unknown. */
  private saveEnd(postId: number, saveFn: () => void): void {
    try {
      saveFn()
    } catch (error) {
      this.logger.logUnknown(postId, ErrorCause.describe(error))
    }
  }

  private static getAttemptId({ delivery }: PublishJob): number {
    return AttemptFinder.getLast(delivery).id
  }
}

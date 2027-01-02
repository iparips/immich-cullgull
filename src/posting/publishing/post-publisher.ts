import type { AccountRepository } from '../accounts'
import type { DeliveryRepository } from '../deliveries'
import { NewAttempt } from '../deliveries/models/new-attempt'
import type { AttemptRunner } from './attempt-runner'
import type { UnknownPostChecker } from './looking'
import type { ConfirmedPost } from './models/confirmed-post'
import { PublishJob } from './models/publish-job'
import { PublishStarted } from './models/publish-started'
import type { PublishGuard } from './publish-guard'

export interface PublishSteps {
  guard: PublishGuard
  runner: AttemptRunner
  checker: UnknownPostChecker
}

/**
 * Publishes a group as the database holds it, whether or not anyone is at the page.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class PostPublisher {
  constructor(
    private readonly steps: PublishSteps,
    private readonly accounts: AccountRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /**
   * Resolves once the attempt is saved, before anything is sent. Throws PostingRefusal. Nothing may
   * be awaited between the check and the save, or the group could change in between.
   */
  async publish(postId: number, confirmed?: ConfirmedPost): Promise<PublishStarted> {
    const openedSession = await this.accounts.openSession()
    const plan = this.steps.guard.check(postId, openedSession, confirmed ?? null)
    const { account, session, caption, photos } = plan
    const delivery = this.deliveries.begin(
      postId,
      account,
      new NewAttempt(caption, photos.length, null),
    )
    return new PublishStarted(this.finish(new PublishJob(delivery, session, photos)))
  }

  private async finish(job: PublishJob): Promise<void> {
    await this.steps.runner.run(job)
    await this.steps.checker.checkIfUnknown(job.delivery.postId)
  }
}

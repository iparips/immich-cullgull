import type { AccountRepository } from '../../accounts'
import { AttemptFinder, type DeliveryRepository } from '../../deliveries'
import type { AttemptAccount } from '../../deliveries/models/attempt-account'
import type { Delivery } from '../../deliveries/models/delivery'
import { PostingRefusal } from '../../models/posting-refusal'
import { ErrorCause } from '../failures'
import type { PublishedRecorder } from '../published-recorder'
import type { PublishingLogger } from '../publishing-logger'
import { LookDoubts } from './look-doubts'
import type { LostPostFinder } from './lost-post-finder'
import type { LookOutcome } from './models/look-outcome'
import { LookUnsure } from './models/look-unsure'

export interface LookSteps {
  accounts: AccountRepository
  finder: LostPostFinder
  recorder: PublishedRecorder
}

/**
 * Settles a post whose making was never confirmed, when a look on Pixelfed can.
 *
 * Externals:
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: writes
 */
export class UnknownPostChecker {
  constructor(
    private readonly steps: LookSteps,
    private readonly deliveries: DeliveryRepository,
    private readonly logger: PublishingLogger,
  ) {}

  /** Looks, and saves what it found. Throws PostingRefusal when the post is not unknown. */
  async check(postId: number): Promise<void> {
    const delivery = this.deliveries.findDelivery(postId)
    if (delivery?.state !== 'unknown') {
      throw new PostingRefusal('This post is settled already. Reload the page.')
    }
    const outcome = await this.look(delivery)
    this.logger.logLook(postId, outcome)
    await this.save(delivery, outcome)
  }

  /** As check, for a post that may be settled by now. Logs an error, and never throws. */
  async checkIfUnknown(postId: number): Promise<void> {
    try {
      const isUnknown = this.deliveries.findDelivery(postId)?.state === 'unknown'
      await (isUnknown ? this.check(postId) : Promise.resolve())
    } catch (error) {
      this.logger.logLookFailed(postId, ErrorCause.describe(error))
    }
  }

  /**
   * For the start: every post cut off while publishing becomes unknown, before the first await. Then
   * each unknown one is looked for. Never throws.
   */
  async recover(): Promise<void> {
    try {
      const unknownIds = this.deliveries.interruptAll()
      await unknownIds.reduce(
        (earlier, postId) => earlier.then(() => this.checkIfUnknown(postId)),
        Promise.resolve(),
      )
    } catch (error) {
      this.logger.logLookFailed(null, ErrorCause.describe(error))
    }
  }

  /** The session comes first, and the account is compared after: one replaced meanwhile shows. */
  private async look(delivery: Delivery): Promise<LookOutcome> {
    const { account } = AttemptFinder.getLast(delivery)
    const session = await this.steps.accounts.openSession()
    if (!this.isConnected(account)) return new LookUnsure(LookDoubts.buildOtherAccount(account))
    if (session === null) return new LookUnsure(LookDoubts.buildNoAccess(account))
    if (session.server !== account.server) {
      return new LookUnsure(LookDoubts.buildOtherAccount(account))
    }
    return this.steps.finder.find(delivery, session)
  }

  private isConnected({ server, id }: AttemptAccount): boolean {
    const connected = this.steps.accounts.find()
    return connected?.server === server && connected.id === id
  }

  private async save(delivery: Delivery, outcome: LookOutcome): Promise<void> {
    const { postId } = delivery
    const { id: attemptId } = AttemptFinder.getLast(delivery)
    switch (outcome.kind) {
      case 'found':
        return this.steps.recorder.record(postId, attemptId, outcome.post)
      case 'absent':
        return this.deliveries.markFailed(
          postId,
          attemptId,
          'Pixelfed does not have this post. You can publish it again.',
          'absent',
        )
      case 'unsure':
        return this.deliveries.markUnknown(postId, attemptId, outcome.doubt)
    }
  }
}

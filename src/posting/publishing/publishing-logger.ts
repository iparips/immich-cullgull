import type { Logger } from '../../shared/server'
import { AttemptFinder } from '../deliveries'
import type { Delivery } from '../deliveries/models/delivery'
import type { LookOutcome } from './looking/models/look-outcome'
import type { PublishStep } from './models/publish-step'

const LOOKS: Record<LookOutcome['kind'], string> = {
  found: 'found',
  absent: 'absent',
  unsure: 'not sure',
}

/** Logs IDs, statuses and error names alone. A cause is one that ErrorCause gives. */
export class PublishingLogger {
  constructor(private readonly logger: Logger) {}

  logBegun(delivery: Delivery): void {
    const { id, photoCount } = AttemptFinder.getLast(delivery)
    this.logger.info(`Publishing: post ${delivery.postId}, attempt ${id}, ${photoCount} photos`)
  }

  logPublished(postId: number, remoteId: string): void {
    this.logger.info(`Published: post ${postId}, Pixelfed post ${remoteId}`)
  }

  logFailed(postId: number, step: PublishStep, cause: string): void {
    this.logger.error(`Publish failed: post ${postId}, at ${step}, ${cause}`)
  }

  logUnknown(postId: number, cause: string): void {
    this.logger.error(`Post unknown: post ${postId}, ${cause}`)
  }

  logLook(postId: number, outcome: LookOutcome): void {
    const cause = outcome.kind === 'unsure' && outcome.cause !== null ? `, ${outcome.cause}` : ''
    this.logger.warn(`Looked for post ${postId}: ${LOOKS[outcome.kind]}${cause}`)
  }

  /** postId is null when none of the unknown posts could be read. */
  logLookFailed(postId: number | null, cause: string): void {
    this.logger.error(
      `Could not look for ${postId === null ? 'posts' : `post ${postId}`}: ${cause}`,
    )
  }

  logFilesKept(postId: number, cause: string): void {
    this.logger.warn(`Prepared files not deleted: post ${postId}, ${cause}`)
  }
}

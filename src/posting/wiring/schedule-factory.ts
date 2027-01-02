import type { Logger } from '../../shared/server'
import type { AccountRepository } from '../accounts'
import type { DeliveryRepository } from '../deliveries'
import type { AlbumImporter, PostRepository } from '../groups'
import {
  QueueApprover,
  ScheduleLogger,
  SchedulePulse,
  ScheduleRunner,
  TurnRecorder,
  TurnRunner,
  TurnTrier,
} from '../schedule'
import type { TextRepository } from '../suggestions'
import type { PublishingServices } from './publishing-factory'
import type { QueueParts } from './queue-factory'

export interface ScheduleFactoryParts {
  queueParts: QueueParts
  publishing: PublishingServices
  importer: AlbumImporter
  accounts: AccountRepository
  posts: PostRepository
  deliveries: DeliveryRepository
  texts: TextRepository
  logger: Logger
}

/**
 * Builds what puts a group in the Queue, and what sends it at its time.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class ScheduleFactory {
  static build(parts: ScheduleFactoryParts): { approver: QueueApprover; pulse: SchedulePulse } {
    const { queueParts, publishing, posts, deliveries, texts } = parts
    const { postingTimes, reconciler } = queueParts
    const { saver, guard } = publishing
    const logger = new ScheduleLogger(parts.logger)
    const turnRunner = ScheduleFactory.buildTurnRunner(parts, logger)
    const context = { logger, nowFn: Date.now }
    const steps = { reconciler, turnRunner }
    const runner = new ScheduleRunner(queueParts, postingTimes, steps, context)
    return {
      approver: new QueueApprover(saver, guard, posts, { ...queueParts, deliveries, texts }),
      pulse: new SchedulePulse(runner, logger),
    }
  }

  private static buildTurnRunner(
    { queueParts, publishing, importer, accounts, deliveries }: ScheduleFactoryParts,
    logger: ScheduleLogger,
  ): TurnRunner {
    const parts = { ...queueParts, deliveries }
    const { postPublisher: publisher, checker } = publishing
    const recorder = new TurnRecorder(parts, logger, Date.now)
    const steps = { importer, accounts, publisher, recorder }
    const trier = new TurnTrier(parts, steps, logger, Date.now)
    return new TurnRunner(parts, { trier, checker, recorder }, Date.now)
  }
}

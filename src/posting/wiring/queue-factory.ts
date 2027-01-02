import type { AccountRepository } from '../accounts'
import type { DeliveryRepository } from '../deliveries'
import type { PostRepository } from '../groups'
import {
  QueueReconciler,
  QueueRepository,
  QueueStateRepository,
  type QueueStores,
  QueueSwitch,
  QueueViewReader,
  TurnRepository,
} from '../queue'
import { PostingTimesRepository } from '../settings'
import type { SqlDatabase } from '../store'

export interface QueueFactoryParts {
  database: SqlDatabase
  accounts: AccountRepository
  posts: PostRepository
  deliveries: DeliveryRepository
}

export interface QueueParts extends QueueStores {
  postingTimes: PostingTimesRepository
  queueSwitch: QueueSwitch
  reconciler: QueueReconciler
  queueView: QueueViewReader
}

/**
 * Builds what keeps the Queue and works on it.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueFactory {
  static build({ database, accounts, posts, deliveries }: QueueFactoryParts): QueueParts {
    const stores = {
      queue: new QueueRepository(database, Date.now),
      turns: new TurnRepository(database, Date.now),
      states: new QueueStateRepository(database),
    }
    const postingTimes = new PostingTimesRepository(database)
    return {
      ...stores,
      postingTimes,
      queueSwitch: new QueueSwitch(stores, accounts, Date.now),
      reconciler: new QueueReconciler(stores.queue, posts, deliveries),
      queueView: new QueueViewReader(stores, postingTimes, posts, deliveries),
    }
  }
}

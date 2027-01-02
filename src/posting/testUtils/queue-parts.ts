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

interface QueueUsers {
  database: SqlDatabase
  accounts: AccountRepository
  posts: PostRepository
  deliveries: DeliveryRepository
}

export function buildQueueStores(database: SqlDatabase, nowFn: () => number): QueueStores {
  return {
    queue: new QueueRepository(database, nowFn),
    turns: new TurnRepository(database, nowFn),
    states: new QueueStateRepository(database),
  }
}

/** The real parts of the Queue, on the test's clock. */
export function buildQueueParts(
  { database, accounts, posts, deliveries }: QueueUsers,
  nowFn: () => number,
) {
  const stores = buildQueueStores(database, nowFn)
  const postingTimes = new PostingTimesRepository(database)
  return {
    ...stores,
    postingTimes,
    queueSwitch: new QueueSwitch(stores, accounts, nowFn),
    reconciler: new QueueReconciler(stores.queue, posts, deliveries),
    queueView: new QueueViewReader(stores, postingTimes, posts, deliveries),
  }
}

export type TestQueueParts = ReturnType<typeof buildQueueParts>

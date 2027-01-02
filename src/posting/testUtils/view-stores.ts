import { DeliveryRepository } from '../deliveries'
import type { ViewStores } from '../posts-view'
import { QueueViewReader } from '../queue'
import { PostingTimesRepository, SettingRepository, SuggestionSettings } from '../settings'
import type { SqlDatabase } from '../store'
import { SuggestionRepository } from '../suggestions'
import { buildGroupStores } from './group-stores'
import { buildQueueStores } from './queue-parts'

/** The real stores a view is read from, over that database. */
export function buildViewStores(
  database: SqlDatabase,
  hasKey = false,
  nowFn: () => number = Date.now,
): ViewStores {
  const groupStores = buildGroupStores(database)
  const deliveries = new DeliveryRepository(database, nowFn)
  const times = new PostingTimesRepository(database)
  const queueStores = buildQueueStores(database, nowFn)
  return {
    ...groupStores,
    deliveries,
    suggestions: new SuggestionRepository(database),
    suggestionSettings: new SuggestionSettings(new SettingRepository(database), hasKey),
    queueView: new QueueViewReader(queueStores, times, groupStores.posts, deliveries),
  }
}

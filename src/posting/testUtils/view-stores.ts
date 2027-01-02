import { DeliveryRepository } from '../deliveries'
import type { ViewStores } from '../posts-view'
import { SettingRepository, SuggestionSettings } from '../settings'
import type { SqlDatabase } from '../store'
import { SuggestionRepository } from '../suggestions'
import { buildGroupStores } from './group-stores'

/** The real stores a view is read from, over that database. */
export function buildViewStores(
  database: SqlDatabase,
  hasKey = false,
  nowFn: () => number = Date.now,
): ViewStores {
  return {
    ...buildGroupStores(database),
    deliveries: new DeliveryRepository(database, nowFn),
    suggestions: new SuggestionRepository(database),
    suggestionSettings: new SuggestionSettings(new SettingRepository(database), hasKey),
  }
}

import type { AccountRepository } from '../accounts'
import { DeliveryRepository } from '../deliveries'
import { AlbumChoiceRepository, AlbumPhotoRepository, PostRepository } from '../groups'
import type { ViewStores } from '../posts-view'
import type { PostServices } from '../server'
import { SettingRepository, SuggestionSettings } from '../settings'
import type { SqlDatabase } from '../store'
import { SuggestionRepository, TextRepository } from '../suggestions'
import type { PostingParts } from './posting-parts'
import { QueueFactory, type QueueParts } from './queue-factory'

interface BuiltStores {
  stores: ViewStores
  queueParts: QueueParts
}

type Keepers = Pick<PostServices, 'deliveries' | 'suggestions' | 'suggestionSettings' | 'texts'>

/**
 * Builds what keeps the groups, their text and how far each has come.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class StoresFactory {
  static buildStores({ config, database }: PostingParts, accounts: AccountRepository): BuiltStores {
    const settings = new SettingRepository(database)
    const posts = new PostRepository(database)
    const deliveries = new DeliveryRepository(database, Date.now)
    const queueParts = QueueFactory.build({ database, accounts, posts, deliveries })
    const stores = {
      posts,
      choices: new AlbumChoiceRepository(database),
      albumPhotos: new AlbumPhotoRepository(database),
      deliveries,
      suggestions: new SuggestionRepository(database),
      suggestionSettings: new SuggestionSettings(settings, config.mistral !== null),
      queueView: queueParts.queueView,
    }
    return { stores, queueParts }
  }

  static buildKeepers(database: SqlDatabase, stores: ViewStores): Keepers {
    const { posts, deliveries, suggestions, suggestionSettings } = stores
    const texts = new TextRepository(database, posts)
    return { deliveries, suggestions, suggestionSettings, texts }
  }
}

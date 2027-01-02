import { DeliveryRepository } from '../deliveries'
import { AlbumChoiceRepository, AlbumPhotoRepository, PostRepository } from '../groups'
import type { ViewStores } from '../posts-view'
import type { PostServices } from '../server'
import { SettingRepository, SuggestionSettings } from '../settings'
import type { SqlDatabase } from '../store'
import { SuggestionRepository, TextRepository } from '../suggestions'
import type { PostingParts } from './posting-parts'

type Keepers = Pick<PostServices, 'deliveries' | 'suggestions' | 'suggestionSettings' | 'texts'>

/**
 * Builds what keeps the groups, their text and how far each has come.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class StoresFactory {
  static buildStores({ config, database }: PostingParts): ViewStores {
    const settings = new SettingRepository(database)
    return {
      posts: new PostRepository(database),
      choices: new AlbumChoiceRepository(database),
      albumPhotos: new AlbumPhotoRepository(database),
      deliveries: new DeliveryRepository(database, Date.now),
      suggestions: new SuggestionRepository(database),
      suggestionSettings: new SuggestionSettings(settings, config.mistral !== null),
    }
  }

  static buildKeepers(database: SqlDatabase, stores: ViewStores): Keepers {
    const { posts, deliveries, suggestions, suggestionSettings } = stores
    const texts = new TextRepository(database, posts)
    return { deliveries, suggestions, suggestionSettings, texts }
  }
}

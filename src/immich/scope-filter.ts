import { NO_ALBUM_ID } from '../wire/models/no-album'
import type { AssetFilter } from './asset-searcher'

export class ScopeFilter {
  /** Finds an album's photos, or for NO_ALBUM_ID the timeline's photos that are in no album. */
  static build(albumId: string): AssetFilter {
    if (albumId !== NO_ALBUM_ID) return { albumIds: { any: [albumId] } }
    return { hasAlbums: { eq: false }, visibility: { eq: 'timeline' } }
  }
}

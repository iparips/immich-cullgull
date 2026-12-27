import { TIMELINE_ID } from '../wire/models/timeline'
import type { AssetFilter } from './asset-searcher'

export class ScopeFilter {
  /** Finds an album's photos, or for TIMELINE_ID every photo in the timeline. */
  static build(albumId: string): AssetFilter {
    if (albumId !== TIMELINE_ID) return { albumIds: { any: [albumId] } }
    return { visibility: { eq: 'timeline' } }
  }
}

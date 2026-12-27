import { TIMELINE_ID } from '../wire/models/timeline'
import type { AssetFilter } from './asset-searcher'

export class ScopeFilter {
  /** Finds an album's photos, or for TIMELINE_ID every one. Leaves out archived photos. */
  static build(albumId: string): AssetFilter {
    const visibility = { eq: 'timeline' } as const
    return albumId === TIMELINE_ID ? { visibility } : { albumIds: { any: [albumId] }, visibility }
  }
}

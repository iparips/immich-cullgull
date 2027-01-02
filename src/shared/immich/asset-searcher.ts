import type { Photo } from '../wire/models/photo'
import { type FoundAsset, PhotoBuilder } from './assets/photo-builder'
import type { ImmichRequestSender } from './immich-request-sender'

const SEARCH_PAGE_SIZE = 1000

export interface AssetFilter {
  albumIds?: { any: string[] } | { all: string[] }
  tagIds?: { any: string[] }
  isFavorite?: { eq: boolean }
  visibility?: { eq: 'timeline' | 'archive' }
}

interface SearchPage<T> {
  assets: { items: T[]; nextCursor: string | null }
}

/**
 * Finds photos in Immich by a filter, across every page of its answer.
 *
 * Externals:
 * - Immich API: reads
 */
export class AssetSearcher {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Never returns trashed photos. File sizes and cameras make a longer answer, so they come only when asked for. */
  async findPhotos(filter: AssetFilter, withExif = false): Promise<Photo[]> {
    return (await this.findAssets(filter, withExif)).map((asset) => PhotoBuilder.build(asset))
  }

  /** As Immich gives them, for a caller that needs more of the camera's details than Photo holds. */
  findAssets<T extends FoundAsset>(filter: AssetFilter, withExif: boolean): Promise<T[]> {
    return this.readPagesFrom<T>({ filter: { ...filter, trashedAt: { eq: null } }, withExif })
  }

  private async readPagesFrom<T>(query: object, cursor?: string): Promise<T[]> {
    const { assets } = await this.sender.sendJson<SearchPage<T>>('POST', '/api/search/metadata', {
      ...query,
      size: SEARCH_PAGE_SIZE,
      cursor,
    })
    if (!assets.nextCursor) return assets.items
    return [...assets.items, ...(await this.readPagesFrom<T>(query, assets.nextCursor))]
  }
}

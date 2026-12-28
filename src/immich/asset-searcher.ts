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

interface SearchPage {
  assets: { items: FoundAsset[]; nextCursor: string | null }
}

export class AssetSearcher {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Never returns trashed photos. File sizes and cameras make a longer answer, so they come only when asked for. */
  async findPhotos(filter: AssetFilter, withExif = false): Promise<Photo[]> {
    const query = { filter: { ...filter, trashedAt: { eq: null } }, withExif }
    return (await this.readPagesFrom(query)).map((asset) => PhotoBuilder.build(asset))
  }

  private async readPagesFrom(query: object, cursor?: string): Promise<FoundAsset[]> {
    const { assets } = await this.sender.sendJson<SearchPage>('POST', '/api/search/metadata', {
      ...query,
      size: SEARCH_PAGE_SIZE,
      cursor,
    })
    if (!assets.nextCursor) return assets.items
    return [...assets.items, ...(await this.readPagesFrom(query, assets.nextCursor))]
  }
}

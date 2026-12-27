import type { Photo } from '../wire/models/photo'
import type { ImmichRequestSender } from './immich-request-sender'

const SEARCH_PAGE_SIZE = 1000

export interface AssetFilter {
  albumIds?: { any: string[] } | { all: string[] }
  tagIds?: { any: string[] }
  isFavorite?: { eq: boolean }
  hasAlbums?: { eq: boolean }
  visibility?: { eq: 'timeline' | 'archive' }
}

interface FoundAsset {
  id: string
  originalFileName: string
  fileCreatedAt: string
  width: number | null
  height: number | null
  type: string
  isEdited: boolean
  isFavorite: boolean
}

interface SearchPage {
  assets: { items: FoundAsset[]; nextCursor: string | null }
}

export class AssetSearcher {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Never returns trashed photos. */
  async findPhotos(filter: AssetFilter): Promise<Photo[]> {
    return (await this.readPagesFrom(filter)).map((asset) => AssetSearcher.buildPhoto(asset))
  }

  private async readPagesFrom(filter: AssetFilter, cursor?: string): Promise<FoundAsset[]> {
    const { assets } = await this.sender.sendJson<SearchPage>('POST', '/api/search/metadata', {
      filter: { ...filter, trashedAt: { eq: null } },
      size: SEARCH_PAGE_SIZE,
      cursor,
    })
    if (!assets.nextCursor) return assets.items
    return [...assets.items, ...(await this.readPagesFrom(filter, assets.nextCursor))]
  }

  private static buildPhoto(asset: FoundAsset): Photo {
    return {
      id: asset.id,
      fileName: asset.originalFileName,
      takenAt: asset.fileCreatedAt,
      // Immich has no size for a file it could not read. A square keeps the layout sums finite.
      width: asset.width ?? 1,
      height: asset.height ?? 1,
      isVideo: asset.type === 'VIDEO',
      isEdited: asset.isEdited,
      isFavourite: asset.isFavorite,
    }
  }
}

import type { Photo } from '../wire/models/photo'
import type { ImmichRequestSender } from './immich-request-sender'

const SEARCH_PAGE_SIZE = 1000

export interface AssetFilter {
  albumIds?: { any: string[] } | { all: string[] }
  tagIds?: { any: string[] }
  isFavorite?: { eq: boolean }
  visibility?: { eq: 'timeline' | 'archive' }
}

interface FoundAsset {
  id: string
  originalFileName: string
  fileCreatedAt: string
  width: number | null
  height: number | null
  type: string
  thumbhash: string | null
  isEdited: boolean
  isFavorite: boolean
  /** Left out unless withExif asks for it. */
  exifInfo?: { fileSizeInByte: number | null; make: string | null; model: string | null }
}

interface SearchPage {
  assets: { items: FoundAsset[]; nextCursor: string | null }
}

export class AssetSearcher {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Never returns trashed photos. File sizes and cameras make a longer answer, so they come only when asked for. */
  async findPhotos(filter: AssetFilter, withExif = false): Promise<Photo[]> {
    const query = { filter: { ...filter, trashedAt: { eq: null } }, withExif }
    return (await this.readPagesFrom(query)).map((asset) => AssetSearcher.buildPhoto(asset))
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

  private static buildPhoto(asset: FoundAsset): Photo {
    return {
      id: asset.id,
      fileName: asset.originalFileName,
      takenAt: asset.fileCreatedAt,
      // Immich has no size for a file it could not read. A square keeps the layout sums finite.
      width: asset.width ?? 1,
      height: asset.height ?? 1,
      fileSizeBytes: asset.exifInfo?.fileSizeInByte ?? null,
      hasCameraDetails: Boolean(asset.exifInfo?.make || asset.exifInfo?.model),
      thumbhash: asset.thumbhash,
      isVideo: asset.type === 'VIDEO',
      isEdited: asset.isEdited,
      isFavourite: asset.isFavorite,
    }
  }
}

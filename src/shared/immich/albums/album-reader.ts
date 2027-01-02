import type { AlbumSummary } from '../../wire/models/album-summary'
import type { Photo } from '../../wire/models/photo'
import type { AssetSearcher } from '../asset-searcher'
import type { ImmichRequestSender } from '../immich-request-sender'
import { ScopeFilter } from '../scope-filter'

interface FoundAlbum {
  id: string
  albumName: string
  assetCount: number
  createdAt: string
}

/**
 * Lists the albums in Immich, and reads the photos of one.
 *
 * Externals:
 * - Immich API: reads
 */
export class AlbumReader {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
  ) {}

  async listAlbums(): Promise<AlbumSummary[]> {
    const albums = await this.sender.sendJson<FoundAlbum[]>('GET', '/api/albums')
    return albums.map(({ id, albumName, assetCount, createdAt }) => ({
      id,
      name: albumName,
      photoCount: assetCount,
      createdAt,
    }))
  }

  /** Oldest first, with their file sizes and whether a camera is named. */
  async readPhotos(albumId: string): Promise<Photo[]> {
    const photos = await this.searcher.findPhotos(ScopeFilter.build(albumId), true)
    return photos.sort(
      (a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt) || a.id.localeCompare(b.id),
    )
  }
}

import { ConcurrencyLimiter } from '../../concurrency'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { TIMELINE_ID } from '../../wire/models/timeline'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'
import type { Photo } from '../../wire/models/photo'
import type { AssetFilter, AssetSearcher } from '../asset-searcher'
import type { ImmichRequestSender } from '../immich-request-sender'
import { ScopeFilter } from '../scope-filter'

const ALBUM_SEARCHES_AT_ONCE = 8

interface FoundAlbum {
  id: string
  albumName: string
  assetCount: number
  createdAt: string
}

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

  /** Oldest first. */
  async readPhotos(albumId: string): Promise<Photo[]> {
    const photos = await this.searcher.findPhotos(ScopeFilter.build(albumId))
    return photos.sort(
      (a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt) || a.id.localeCompare(b.id),
    )
  }

  async readOtherAlbumNames(albumId: string): Promise<OtherAlbumNames> {
    const albums = await this.listAlbums()
    const others = albums.filter(({ id, photoCount }) => id !== albumId && photoCount > 0)
    const limiter = new ConcurrencyLimiter(ALBUM_SEARCHES_AT_ONCE)
    const memberships = await Promise.all(
      others.map((other) => limiter.run(() => this.findSharedPhotoIds(albumId, other))),
    )
    return AlbumReader.collectNamesByPhoto(memberships.flat())
  }

  private async findSharedPhotoIds(albumId: string, { id, name }: AlbumSummary) {
    const filter: AssetFilter =
      albumId === TIMELINE_ID
        ? { ...ScopeFilter.build(albumId), albumIds: { any: [id] } }
        : { albumIds: { all: [albumId, id] } }
    const photos = await this.searcher.findPhotos(filter)
    return photos.map((photo) => ({ photoId: photo.id, name }))
  }

  private static collectNamesByPhoto(
    memberships: { photoId: string; name: string }[],
  ): OtherAlbumNames {
    const byPhoto = Map.groupBy(memberships, ({ photoId }) => photoId)
    return Object.fromEntries(
      [...byPhoto].map(([photoId, entries]) => [photoId, entries.map(({ name }) => name)]),
    )
  }
}

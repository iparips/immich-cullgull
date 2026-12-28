import { ConcurrencyLimiter } from '../../concurrency'
import type { AddableAlbum } from '../../wire/models/album-adds/addable-albums'
import type { AlbumSummary, NamedAlbum } from '../../wire/models/album-summary'
import { TIMELINE_ID } from '../../wire/models/timeline'
import type { OtherAlbumsByPhoto } from '../../wire/models/other-albums'
import type { Photo } from '../../wire/models/photo'
import type { AssetFilter, AssetSearcher } from '../asset-searcher'
import type { ImmichRequestSender } from '../immich-request-sender'
import { ScopeFilter } from '../scope-filter'

const ALBUM_SEARCHES_AT_ONCE = 8

interface AlbumMember {
  user: { id: string }
  role: 'owner' | 'editor' | 'viewer'
}

interface FoundAlbum {
  id: string
  albumName: string
  assetCount: number
  createdAt: string
  updatedAt: string
  albumUsers: AlbumMember[]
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

  /** The user's own albums, and those shared with them that they may add to. */
  async listAddable(): Promise<AddableAlbum[]> {
    const [owned, shared] = await Promise.all([
      this.sender.sendJson<FoundAlbum[]>('GET', '/api/albums?isOwned=true'),
      this.sender.sendJson<FoundAlbum[]>('GET', '/api/albums?isOwned=false'),
    ])
    // Immich does not say who the key belongs to, but the user owns every owned album.
    const userId = owned[0]?.albumUsers.find(({ role }) => role === 'owner')?.user.id ?? null
    const open = shared.filter((album) => AlbumReader.mayAddTo(album, userId))
    return [...owned, ...open].map(({ id, albumName, assetCount, createdAt, updatedAt }) => ({
      id,
      name: albumName,
      photoCount: assetCount,
      createdAt,
      updatedAt,
    }))
  }

  /** The albums a photo is in that this user may add to. */
  async listAddableOf(photoId: string, userId: string): Promise<NamedAlbum[]> {
    const path = `/api/albums?assetId=${photoId}`
    const albums = await this.sender.sendJson<FoundAlbum[]>('GET', path)
    return albums
      .filter((album) => AlbumReader.mayAddTo(album, userId))
      .map(({ id, albumName }) => ({ id, name: albumName }))
  }

  /** Oldest first, with their file sizes and whether a camera is named. */
  async readPhotos(albumId: string): Promise<Photo[]> {
    const photos = await this.searcher.findPhotos(ScopeFilter.build(albumId), true)
    return photos.sort(
      (a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt) || a.id.localeCompare(b.id),
    )
  }

  async readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {
    const albums = await this.listAlbums()
    const others = albums.filter(({ id, photoCount }) => id !== albumId && photoCount > 0)
    const limiter = new ConcurrencyLimiter(ALBUM_SEARCHES_AT_ONCE)
    const memberships = await Promise.all(
      others.map((other) => limiter.run(() => this.findSharedPhotoIds(albumId, other))),
    )
    return AlbumReader.collectByPhoto(memberships.flat())
  }

  private async findSharedPhotoIds(albumId: string, { id, name }: AlbumSummary) {
    const filter: AssetFilter =
      albumId === TIMELINE_ID
        ? { ...ScopeFilter.build(albumId), albumIds: { any: [id] } }
        : { albumIds: { all: [albumId, id] } }
    const photos = await this.searcher.findPhotos(filter)
    return photos.map((photo) => ({ photoId: photo.id, album: { id, name } }))
  }

  /** Without the user's ID, true when any member but the owner may add. */
  private static mayAddTo({ albumUsers }: FoundAlbum, userId: string | null): boolean {
    if (userId === null) return albumUsers.some(({ role }) => role === 'editor')
    return albumUsers.some(({ user, role }) => user.id === userId && role !== 'viewer')
  }

  private static collectByPhoto(
    memberships: { photoId: string; album: NamedAlbum }[],
  ): OtherAlbumsByPhoto {
    const byPhoto = Map.groupBy(memberships, ({ photoId }) => photoId)
    return Object.fromEntries(
      [...byPhoto].map(([photoId, entries]) => [photoId, entries.map(({ album }) => album)]),
    )
  }
}

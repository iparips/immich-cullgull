import type { AddableAlbum } from '../../wire/models/album-adds/addable-albums'
import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { ImmichRequestSender } from '../../../shared/immich'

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

/**
 * Lists the albums this user may add photos to.
 *
 * Externals:
 * - Immich API: reads
 */
export class AddableAlbumReader {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** The user's own albums, and those shared with them that they may add to. */
  async listAddable(): Promise<AddableAlbum[]> {
    const [owned, shared] = await Promise.all([
      this.sender.sendJson<FoundAlbum[]>('GET', '/api/albums?isOwned=true'),
      this.sender.sendJson<FoundAlbum[]>('GET', '/api/albums?isOwned=false'),
    ])
    // Immich does not say who the key belongs to, but the user owns every owned album.
    const userId = owned[0]?.albumUsers.find(({ role }) => role === 'owner')?.user.id ?? null
    const open = shared.filter((album) => AddableAlbumReader.mayAddTo(album, userId))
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
      .filter((album) => AddableAlbumReader.mayAddTo(album, userId))
      .map(({ id, albumName }) => ({ id, name: albumName }))
  }

  /** Without the user's ID, true when any member but the owner may add. */
  private static mayAddTo({ albumUsers }: FoundAlbum, userId: string | null): boolean {
    if (userId === null) return albumUsers.some(({ role }) => role === 'editor')
    return albumUsers.some(({ user, role }) => user.id === userId && role !== 'viewer')
  }
}

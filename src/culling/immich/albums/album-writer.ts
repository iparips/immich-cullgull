import { ImmichError, type ImmichRequestSender } from '../../../shared/immich'

const ALBUM_IS_CLOSED = 'The album is gone from Immich, or you may no longer add to it.'
const ALBUM_IS_LOCKED = 'The album is gone from Immich, or you may no longer take photos out of it.'

/** Immich's answer for one photo. */
export interface PhotoAnswer {
  id: string
  success: boolean
  error?: string
}

export interface CreatedAlbum {
  id: string
  photoCount: number
}

/**
 * Adds photos to an album, takes them out, and makes a new album.
 *
 * Externals:
 * - Immich API: writes
 */
export class AlbumWriter {
  constructor(private readonly sender: ImmichRequestSender) {}

  async addPhotos(albumId: string, photoIds: string[]): Promise<PhotoAnswer[]> {
    return this.sender
      .sendJson<PhotoAnswer[]>('PUT', `/api/albums/${albumId}/assets`, { ids: photoIds })
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, {
          400: ALBUM_IS_CLOSED,
          403: 'The API key lacks albumAsset.create.',
          404: ALBUM_IS_CLOSED,
        }),
      )
  }

  async removePhotos(albumId: string, photoIds: string[]): Promise<PhotoAnswer[]> {
    return this.sender
      .sendJson<PhotoAnswer[]>('DELETE', `/api/albums/${albumId}/assets`, { ids: photoIds })
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, {
          400: ALBUM_IS_LOCKED,
          403: 'The API key lacks albumAsset.delete.',
          404: ALBUM_IS_LOCKED,
        }),
      )
  }

  async createAlbum(name: string, photoIds: string[]): Promise<CreatedAlbum> {
    const album = await this.sender
      .sendJson<{ id: string; assetCount: number }>('POST', '/api/albums', {
        albumName: name,
        assetIds: photoIds,
      })
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, { 403: 'The API key lacks album.create.' }),
      )
    return { id: album.id, photoCount: album.assetCount }
  }
}

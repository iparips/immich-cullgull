import { ImmichError } from '../immich-error'
import type { ImmichRequestSender } from '../immich-request-sender'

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

export class AlbumWriter {
  constructor(private readonly sender: ImmichRequestSender) {}

  async addPhotos(albumId: string, photoIds: string[]): Promise<PhotoAnswer[]> {
    return this.sender
      .sendJson<PhotoAnswer[]>('PUT', `/api/albums/${albumId}/assets`, { ids: photoIds })
      .catch((error: unknown) =>
        AlbumWriter.throwExplained(error, {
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
        AlbumWriter.throwExplained(error, {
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
        AlbumWriter.throwExplained(error, { 403: 'The API key lacks album.create.' }),
      )
    return { id: album.id, photoCount: album.assetCount }
  }

  /** Keeps the status, and passes on an error that has no message here. */
  private static throwExplained(error: unknown, messages: Record<number, string>): never {
    const status = error instanceof ImmichError ? error.status : null
    const message = status === null ? undefined : messages[status]
    throw message === undefined ? error : new ImmichError(message, status)
  }
}

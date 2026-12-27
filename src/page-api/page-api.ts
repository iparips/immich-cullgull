import type { AlbumContents } from '../wire/models/album-contents'
import type { AlbumSummary } from '../wire/models/album-summary'
import type { FetchFn } from '../wire/models/fetch-fn'
import type { ImageSize } from '../wire/models/image-size'
import type { OtherAlbumNames } from '../wire/models/other-album-names'
import type { Photo } from '../wire/models/photo'
import type { PhotoMark } from '../wire/models/photo-mark'
import type { TrashOutcome } from '../wire/models/trash-outcome'
import type { TrashRequest } from '../wire/models/trash-request'

/** The page's own server. Every method throws with the server's message when it refuses. */
export class PageApi {
  constructor(private readonly fetchFn: FetchFn) {}

  listAlbums(): Promise<AlbumSummary[]> {
    return this.readJson('/api/albums')
  }

  readAlbum(albumId: string): Promise<AlbumContents> {
    return this.readJson(`/api/albums/${albumId}`)
  }

  readOtherAlbumNames(albumId: string): Promise<OtherAlbumNames> {
    return this.readJson(`/api/albums/${albumId}/other-albums`)
  }

  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    await this.send(`/api/marks/${photoId}`, { method: 'PUT', body: JSON.stringify({ mark }) })
  }

  async markLookedAt(photoIds: readonly string[]): Promise<void> {
    await this.send('/api/looked-at', { method: 'POST', body: JSON.stringify({ photoIds }) })
  }

  trash(albumId: string, request: TrashRequest): Promise<TrashOutcome> {
    return this.postJson(`/api/albums/${albumId}/trash`, request)
  }

  trashCulled(albumId: string, photoIds: readonly string[]): Promise<TrashOutcome> {
    return this.postJson(`/api/albums/${albumId}/trash-culled`, { photoIds })
  }

  async restore(photoIds: readonly string[]): Promise<void> {
    await this.send('/api/restore', { method: 'POST', body: JSON.stringify({ photoIds }) })
  }

  async downloadFullSize(photo: Photo, signal: AbortSignal): Promise<Blob> {
    const response = await this.send(PageApi.getImageUrl(photo, 'full-size'), { signal })
    return response.blob()
  }

  static getImageUrl(photo: Photo, size: ImageSize): string {
    return `/api/photos/${photo.id}/${size}${photo.isEdited ? '?edited=1' : ''}`
  }

  private async readJson<T>(path: string): Promise<T> {
    const response = await this.send(path, {})
    return (await response.json()) as T
  }

  private async postJson<T>(path: string, body: object): Promise<T> {
    const response = await this.send(path, { method: 'POST', body: JSON.stringify(body) })
    return (await response.json()) as T
  }

  private async send(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchFn(path, init)
    if (response.ok) return response
    const { message } = (await response.json()) as { message: string }
    throw new Error(message)
  }
}

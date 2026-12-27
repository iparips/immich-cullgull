import type { AlbumContents } from '../wire/models/album-contents'
import type { AlbumSummary } from '../wire/models/album-summary'
import type { FetchFn } from '../wire/models/fetch-fn'
import type { ImageSize } from '../wire/models/image-size'
import type { OtherAlbumNames } from '../wire/models/other-album-names'
import type { Photo } from '../wire/models/photo'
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

  async setPicked(photoId: string, isPicked: boolean): Promise<void> {
    await this.send(`/api/picks/${photoId}`, { method: isPicked ? 'PUT' : 'DELETE' })
  }

  async markLookedAt(photoIds: readonly string[]): Promise<void> {
    await this.send('/api/looked-at', { method: 'POST', body: JSON.stringify({ photoIds }) })
  }

  async trash(albumId: string, request: TrashRequest): Promise<TrashOutcome> {
    const init = { method: 'POST', body: JSON.stringify(request) }
    const response = await this.send(`/api/albums/${albumId}/trash`, init)
    return (await response.json()) as TrashOutcome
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

  private async send(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchFn(path, init)
    if (response.ok) return response
    const { message } = (await response.json()) as { message: string }
    throw new Error(message)
  }
}

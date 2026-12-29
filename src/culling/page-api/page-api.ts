import type { AddableAlbums } from '../wire/models/album-adds/addable-albums'
import type { AlbumAddOutcome } from '../wire/models/album-adds/album-add-outcome'
import type { AlbumChangeOutcome } from '../wire/models/album-adds/album-change-outcome'
import type { AlbumContents } from '../wire/models/album-contents'
import type { AlbumSummary } from '../../shared/wire/models/album-summary'
import type {
  CropOutcome,
  CropRequest,
  CropUndoRequest,
  UndoneCrop,
} from '../wire/models/crops/crop-requests'
import type { CropStart } from '../wire/models/crops/crop-start'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import type { ImageSize } from '../../shared/wire/models/image-size'
import type { MoveOutcome } from '../wire/models/move-outcome'
import type { MarksRequest, UndoRequest } from '../wire/models/move-requests'
import type { OtherAlbumsByPhoto } from '../wire/models/other-albums'
import type { Photo } from '../../shared/wire/models/photo'
import type { PhotoMark } from '../wire/models/photo-mark'
import type { WeeklyPicks } from '../wire/models/weekly-picks'

/** The page's own server. Every method throws with the server's message when it refuses. */
export class PageApi {
  constructor(private readonly fetchFn: FetchFn) {}

  listAlbums(): Promise<AlbumSummary[]> {
    return this.readJson('/api/albums')
  }

  readAlbum(albumId: string): Promise<AlbumContents> {
    return this.readJson(`/api/albums/${albumId}`)
  }

  readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {
    return this.readJson(`/api/albums/${albumId}/other-albums`)
  }

  async setMark(photoId: string, mark: PhotoMark): Promise<void> {
    await this.send(`/api/marks/${photoId}`, { method: 'PUT', body: JSON.stringify({ mark }) })
  }

  async setFavourite(photoId: string, isFavourite: boolean): Promise<void> {
    const body = JSON.stringify({ isFavourite })
    await this.send(`/api/favourites/${photoId}`, { method: 'PUT', body })
  }

  async markLookedAt(photoIds: readonly string[]): Promise<void> {
    await this.send('/api/looked-at', { method: 'POST', body: JSON.stringify({ photoIds }) })
  }

  applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {
    return this.postJson(`/api/albums/${albumId}/apply-marks`, request)
  }

  archive(albumId: string, photoIds: readonly string[]): Promise<MoveOutcome> {
    return this.postJson(`/api/albums/${albumId}/archive`, { photoIds })
  }

  readWeeklyPicks(photos: readonly Photo[], signal: AbortSignal): Promise<WeeklyPicks> {
    const screenshots = photos.map(({ id, isEdited }) => ({ id, isEdited }))
    return this.postJson('/api/weekly-picks', { screenshots }, signal)
  }

  async undo(request: UndoRequest): Promise<void> {
    await this.send('/api/undo', { method: 'POST', body: JSON.stringify(request) })
  }

  listAddableAlbums(): Promise<AddableAlbums> {
    return this.readJson('/api/addable-albums')
  }

  addToAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumAddOutcome> {
    return this.postJson(`/api/albums/${albumId}/photos`, { photoIds })
  }

  addToNewAlbum(name: string, photoIds: readonly string[]): Promise<AlbumAddOutcome> {
    return this.postJson('/api/albums', { name, photoIds })
  }

  removeFromAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumChangeOutcome> {
    return this.postJson(`/api/albums/${albumId}/remove-photos`, { photoIds })
  }

  putBackInAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumChangeOutcome> {
    return this.postJson(`/api/albums/${albumId}/put-back-photos`, { photoIds })
  }

  readCropStart(photoId: string, signal: AbortSignal): Promise<CropStart> {
    return this.readJson(`/api/crops/${photoId}`, signal)
  }

  saveCrop(photoId: string, request: CropRequest): Promise<CropOutcome> {
    return this.postJson(`/api/crops/${photoId}`, request)
  }

  undoCrop(photoId: string, request: CropUndoRequest): Promise<UndoneCrop> {
    return this.postJson(`/api/crops/${photoId}/undo`, request)
  }

  async downloadFullSize(photo: Photo, signal: AbortSignal): Promise<Blob> {
    const response = await this.send(PageApi.getImageUrl(photo, 'full-size'), { signal })
    return response.blob()
  }

  /** Without its crop, turn or flip, whatever the photo has. */
  static getWholePreviewUrl(photoId: string): string {
    return `/api/photos/${photoId}/preview`
  }

  static getImageUrl(photo: Photo, size: ImageSize): string {
    const { id, pictureVersion } = photo
    const path = `/api/photos/${id}/${size}`
    if (pictureVersion === null) return path
    // The browser keeps a picture for a day, so each edit has an address of its own.
    return `${path}?${new URLSearchParams({ edited: '1', v: pictureVersion })}`
  }

  private async readJson<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await this.send(path, signal ? { signal } : {})
    return (await response.json()) as T
  }

  private async postJson<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {
    const response = await this.send(path, { method: 'POST', body: JSON.stringify(body), signal })
    return (await response.json()) as T
  }

  private async send(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchFn(path, init)
    if (response.ok) return response
    const { message } = (await response.json()) as { message: string }
    throw new Error(message)
  }
}

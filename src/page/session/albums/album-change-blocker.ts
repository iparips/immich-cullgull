import type { SessionContents } from '../cull-session'

export class AlbumChangeBlocker {
  /** A change to the open album moves its photos, so it waits as a delete does. */
  static isBlocked(
    { changingAlbums, isMoving, hasUnsavedMarks }: SessionContents,
    albumId: string,
    isOpenAlbum: boolean,
  ): boolean {
    return changingAlbums.has(albumId) || (isOpenAlbum && (isMoving || hasUnsavedMarks))
  }
}

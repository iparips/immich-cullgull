import type { NamedAlbum } from '../../../wire/models/album-summary'

/** The photos one untick took out of an album. */
export class AlbumRemoval {
  constructor(
    readonly album: NamedAlbum,
    readonly photoIds: readonly string[],
    readonly isFromOpenAlbum: boolean,
  ) {}

  /** Null when none is left to put back. */
  without(photoIds: readonly string[]): AlbumRemoval | null {
    const left = this.photoIds.filter((id) => !photoIds.includes(id))
    return left.length === 0 ? null : new AlbumRemoval(this.album, left, this.isFromOpenAlbum)
  }
}

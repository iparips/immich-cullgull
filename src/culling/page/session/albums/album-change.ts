import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { OtherAlbumsByPhoto } from '../../../wire/models/other-albums'

/** Photos that are now in an album, or now out of it. */
export class AlbumChange {
  constructor(
    private readonly album: NamedAlbum,
    private readonly photoIds: readonly string[],
    private readonly isIn: boolean,
  ) {}

  /** A photo it does not change keeps its very same list, so that its card is not drawn again. */
  applyTo(otherAlbums: OtherAlbumsByPhoto): OtherAlbumsByPhoto {
    const changed = this.photoIds
      .map((id) => ({ id, albums: otherAlbums[id] ?? [] }))
      .filter(({ albums }) => this.isListedIn(albums) !== this.isIn)
      .map(({ id, albums }) => [id, this.changeList(albums)] as const)
    return { ...otherAlbums, ...Object.fromEntries(changed) }
  }

  private isListedIn(albums: readonly NamedAlbum[]): boolean {
    return albums.some(({ id }) => id === this.album.id)
  }

  private changeList(albums: readonly NamedAlbum[]): readonly NamedAlbum[] {
    return this.isIn ? [...albums, this.album] : albums.filter(({ id }) => id !== this.album.id)
  }
}

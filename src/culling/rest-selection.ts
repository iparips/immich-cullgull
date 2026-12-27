import type { OtherAlbumNames } from '../wire/models/other-album-names'

/** The album's unpicked photos under review, less those the user takes out. */
export class RestSelection {
  constructor(
    readonly photoIds: readonly string[],
    readonly leftOutIds: ReadonlySet<string>,
  ) {}

  toggle(photoId: string): RestSelection {
    const others = [...this.leftOutIds].filter((id) => id !== photoId)
    const isLeftOut = this.leftOutIds.has(photoId)
    return new RestSelection(this.photoIds, new Set(isLeftOut ? others : [...others, photoId]))
  }

  getSelectedIds(): string[] {
    return this.photoIds.filter((id) => !this.leftOutIds.has(id))
  }

  getSelectedIdsInOtherAlbums(names: OtherAlbumNames): string[] {
    return this.getSelectedIds().filter((id) => id in names)
  }
}

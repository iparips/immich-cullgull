import type { AddableAlbum, AddableAlbums } from '../../../../wire/models/album-adds/addable-albums'
import { AlbumSorter } from '../../albums/album-sorter'

/** The menu's albums: one set apart at the top, and the others Z to A. */
export class AlbumMenuList {
  constructor(
    readonly top: AddableAlbum | null,
    readonly others: readonly AddableAlbum[],
  ) {}

  /** Leaves out those in fullIds, which adding would not change. At the top is the last album added to here, or else the one Immich updated last. */
  static build(
    { albums, lastAlbumId }: AddableAlbums,
    fullIds: ReadonlySet<string>,
  ): AlbumMenuList {
    const offered = albums.filter(({ id }) => !fullIds.has(id))
    const top =
      offered.find(({ id }) => id === lastAlbumId) ?? AlbumMenuList.findLastUpdated(offered)
    const others = offered.filter((album) => album !== top)
    return new AlbumMenuList(top, AlbumSorter.sort(others, 'name-z-a'))
  }

  filterByName(nameText: string): AlbumMenuList {
    const wanted = nameText.trim().toLowerCase()
    const isWanted = ({ name }: AddableAlbum) => name.toLowerCase().includes(wanted)
    const top = this.top && isWanted(this.top) ? this.top : null
    return new AlbumMenuList(top, this.others.filter(isWanted))
  }

  isEmpty(): boolean {
    return this.top === null && this.others.length === 0
  }

  private static findLastUpdated(albums: readonly AddableAlbum[]): AddableAlbum | null {
    const latestFirst = albums.toSorted((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    return latestFirst.at(0) ?? null
  }
}

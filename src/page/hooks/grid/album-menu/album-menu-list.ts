import type { AddableAlbum, AddableAlbums } from '../../../../wire/models/album-adds/addable-albums'
import { AlbumSorter } from '../../albums/album-sorter'

const MOST_RECENT = 3

/** The menu's albums: a few set apart at the top, and the others Z to A. */
export class AlbumMenuList {
  constructor(
    readonly top: readonly AddableAlbum[],
    readonly others: readonly AddableAlbum[],
  ) {}

  /** Leaves out those in fullIds, which adding would not change. At the top are the last albums added to here, or else the one Immich updated last. */
  static build(
    { albums, recentAlbumIds }: AddableAlbums,
    fullIds: ReadonlySet<string>,
  ): AlbumMenuList {
    const offered = albums.filter(({ id }) => !fullIds.has(id))
    const recent = recentAlbumIds
      .flatMap((recentId) => offered.filter(({ id }) => id === recentId))
      .slice(0, MOST_RECENT)
    const top = recent.length > 0 ? recent : AlbumMenuList.findLastUpdated(offered)
    const others = offered.filter((album) => !top.includes(album))
    return new AlbumMenuList(top, AlbumSorter.sort(others, 'name-z-a'))
  }

  filterByName(nameText: string): AlbumMenuList {
    const wanted = nameText.trim().toLowerCase()
    const isWanted = ({ name }: AddableAlbum) => name.toLowerCase().includes(wanted)
    return new AlbumMenuList(this.top.filter(isWanted), this.others.filter(isWanted))
  }

  isEmpty(): boolean {
    return this.top.length === 0 && this.others.length === 0
  }

  /** That one alone, or none when there are no albums. */
  private static findLastUpdated(albums: readonly AddableAlbum[]): AddableAlbum[] {
    const latestFirst = albums.toSorted((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    return latestFirst.slice(0, 1)
  }
}

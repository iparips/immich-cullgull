import { GridArrangement } from '../hooks/grid/grid-arrangement'
import { GridSearch } from './grid-search'

export type AddressedKind = 'grid' | 'photo' | 'group' | 'compare' | 'weekly-picks'

/** Lets no ID reach another request path, since the album's goes into one. */
const PATH = /^\/album\/([\w-]+)(?:\/(photo|compare|weekly-picks)(?:\/([\w-]+))?)?$/

/** An address inside an album. Null stands for the list of albums. */
export class AlbumAddress {
  private constructor(
    readonly albumId: string,
    readonly arrangement: GridArrangement,
    readonly kind: AddressedKind,
    /** The photo's, the group's or the compared photos'. None for the others. */
    readonly ids: readonly string[],
  ) {}

  /** The album's grid, as it starts. */
  static build(albumId: string): AlbumAddress {
    return new AlbumAddress(albumId, GridArrangement.start(albumId), 'grid', [])
  }

  /** Null for any path but those of an album's views. */
  static parse(
    { pathname, search }: Pick<Location, 'pathname' | 'search'>,
    historyState: unknown,
  ): AlbumAddress | null {
    const match = PATH.exec(pathname)
    if (!match) return null
    const [, albumId, view, id] = match
    const grid = AlbumAddress.build(albumId).arrange(GridSearch.parse(search, albumId))
    return id === undefined
      ? grid.moveToViewWithoutId(view, historyState)
      : grid.moveToViewWithId(view, id)
  }

  moveToGrid(): AlbumAddress {
    return this.moveTo('grid', [])
  }

  moveToPhoto(photoId: string): AlbumAddress {
    return this.moveTo('photo', [photoId])
  }

  moveToGroup(groupId: string): AlbumAddress {
    return this.moveTo('group', [groupId])
  }

  moveToComparison(photoIds: readonly string[]): AlbumAddress {
    return this.moveTo('compare', photoIds)
  }

  moveToWeeklyPicks(): AlbumAddress {
    return this.moveTo('weekly-picks', [])
  }

  /** The same view, with other filters. */
  arrange(arrangement: GridArrangement): AlbumAddress {
    return new AlbumAddress(this.albumId, arrangement, this.kind, this.ids)
  }

  /** The same address when no ID in it changes. Only for the photo and comparison views. */
  replacePhotos(findIdFn: (photoId: string) => string): AlbumAddress {
    if (this.kind !== 'photo' && this.kind !== 'compare') return this
    const ids = this.ids.map((id) => findIdFn(id))
    return ids.every((id, index) => id === this.ids[index]) ? this : this.moveTo(this.kind, ids)
  }

  /** With the filters. */
  getPath(): string {
    const views: Record<AddressedKind, string> = {
      grid: '',
      photo: `/photo/${this.ids[0]}`,
      group: `/compare/${this.ids[0]}`,
      compare: '/compare',
      'weekly-picks': '/weekly-picks',
    }
    const search = GridSearch.format(this.arrangement, this.albumId)
    return `/album/${this.albumId}${views[this.kind]}${search}`
  }

  /** What the browser keeps with the step. Null for all but a comparison. */
  getHistoryState(): { comparedIds: readonly string[] } | null {
    return this.kind === 'compare' ? { comparedIds: this.ids } : null
  }

  private moveTo(kind: AddressedKind, ids: readonly string[]): AlbumAddress {
    return new AlbumAddress(this.albumId, this.arrangement, kind, ids)
  }

  private moveToViewWithId(view: string, id: string): AlbumAddress | null {
    if (view === 'photo') return this.moveToPhoto(id)
    return view === 'compare' ? this.moveToGroup(id) : null
  }

  /** The grid for a comparison whose photos were not kept, as in a new tab. */
  private moveToViewWithoutId(view: string | undefined, historyState: unknown) {
    if (view === 'photo') return null
    if (view === 'weekly-picks') return this.moveToWeeklyPicks()
    const comparedIds = view === 'compare' ? AlbumAddress.readComparedIds(historyState) : []
    return comparedIds.length > 0 ? this.moveToComparison(comparedIds) : this
  }

  private static readComparedIds(historyState: unknown): readonly string[] {
    const { comparedIds } = (historyState ?? {}) as Record<string, unknown>
    if (!Array.isArray(comparedIds)) return []
    return comparedIds.filter((id) => typeof id === 'string')
  }
}

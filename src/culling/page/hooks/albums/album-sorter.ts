import type { AlbumSummary, NamedAlbum } from '../../../../shared/wire/models/album-summary'

type CompareFn = (a: AlbumSummary, b: AlbumSummary) => number

const compareNames = (a: NamedAlbum, b: NamedAlbum) =>
  a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
const compareAges: CompareFn = (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
const compareSizes: CompareFn = (a, b) => a.photoCount - b.photoCount

const ORDERS = {
  newest: { label: 'Newest first', compareFn: (a, b) => compareAges(b, a) },
  oldest: { label: 'Oldest first', compareFn: compareAges },
  'name-a-z': { label: 'Name, A to Z', compareFn: compareNames },
  'name-z-a': { label: 'Name, Z to A', compareFn: (a, b) => compareNames(b, a) },
  'most-photos': { label: 'Most photos', compareFn: (a, b) => compareSizes(b, a) },
  'fewest-photos': { label: 'Fewest photos', compareFn: compareSizes },
} satisfies Record<string, { label: string; compareFn: CompareFn }>

export type AlbumOrder = keyof typeof ORDERS

export class AlbumSorter {
  static readonly choices = Object.entries(ORDERS).map(([order, { label }]) => ({
    order: order as AlbumOrder,
    label,
  }))

  static sort<T extends AlbumSummary>(albums: readonly T[], order: AlbumOrder): T[] {
    return albums.toSorted(ORDERS[order].compareFn)
  }

  /** From Z to A. */
  static sortByName<T extends NamedAlbum>(albums: readonly T[]): T[] {
    return albums.toSorted((a, b) => compareNames(b, a))
  }
}

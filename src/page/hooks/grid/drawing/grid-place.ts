import type { GridListing } from './grid-listing'
import { GridScreen } from './grid-screen'

interface HeldRow {
  /** Of the row's first photo, among those listed then. */
  index: number
  /** From the top of the window to the row's cells. */
  offset: number
}

/** Where the grid was when the user left it, and the photos compared since. */
export class GridPlace {
  constructor(
    private readonly listedIds: readonly string[],
    private readonly focusedId: string | null,
    readonly held: HeldRow,
    private readonly comparedIds: readonly string[] = [],
  ) {}

  static measure(list: HTMLElement, listing: GridListing, focusedId: string | null): GridPlace {
    const screen = GridScreen.measure(list, listing)
    const index = screen.findFirstShown()
    return new GridPlace(listing.photoIds, focusedId, { index, offset: screen.getOffset(index) })
  }

  setCompared(photoIds: readonly string[]): GridPlace {
    return new GridPlace(this.listedIds, this.focusedId, this.held, photoIds)
  }

  /** The held photo, or the nearest still listed. Null when none is. */
  findHeld(photoIds: readonly string[]): string | null {
    return this.findNearest(this.held.index, new Set(photoIds))
  }

  /** The nearest photo still listed to each one compared. Leaves out those never listed. */
  findCompared(photoIds: readonly string[]): string[] {
    const stillListed = new Set(photoIds)
    return this.comparedIds
      .map((id) => this.findNearest(this.listedIds.indexOf(id), stillListed))
      .filter((id) => id !== null)
  }

  /** The first of findCompared, else the photo that had the focus, or the nearest to it. */
  findFocus(photoIds: readonly string[]): string | null {
    const [firstCompared] = this.findCompared(photoIds)
    if (firstCompared !== undefined) return firstCompared
    const focusedIndex = this.focusedId === null ? -1 : this.listedIds.indexOf(this.focusedId)
    return this.findNearest(focusedIndex, new Set(photoIds))
  }

  /** The photo itself, else the next one still listed, else the last before it. */
  private findNearest(index: number, stillListed: ReadonlySet<string>): string | null {
    if (index < 0) return null
    const isListed = (id: string) => stillListed.has(id)
    const next = this.listedIds.slice(index).find(isListed)
    return next ?? this.listedIds.slice(0, index).findLast(isListed) ?? null
  }
}

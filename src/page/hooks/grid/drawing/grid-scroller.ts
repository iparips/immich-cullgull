import type { DrawnPhotos } from './drawn-photos'
import type { GridListing } from './grid-listing'
import type { GridPlace } from './grid-place'
import { GridScreen } from './grid-screen'

/** Scrolls the page to a new focus, and otherwise holds one photo at its height on screen. */
export class GridScroller {
  private focusedId: string | null = null
  private heldId: string | null = null
  private heldOffset = 0
  private scrollY = 0
  private windowHeight = 0
  private cellHeight = 0

  /** Null when the grid has no place to return to. It is used once, by the first settle. */
  constructor(private returnPlace: GridPlace | null = null) {}

  /** After a render or a resize: scrolls where needed, and returns what to draw there. */
  settle(list: HTMLElement, listing: GridListing, focusedId: string | null): DrawnPhotos {
    const screen = GridScreen.measure(list, listing)
    const distance = this.getDistance(screen, listing.photoIds, focusedId)
    this.returnPlace = null
    if (Math.abs(distance) >= 1) window.scrollBy(0, distance)
    return this.follow(list, listing, focusedId)
  }

  /** After the user scrolls: moves nothing, and returns what to draw. */
  follow(list: HTMLElement, listing: GridListing, focusedId: string | null): DrawnPhotos {
    const screen = GridScreen.measure(list, listing)
    const { photoIds } = listing
    const focusedIndex = focusedId === null ? -1 : photoIds.indexOf(focusedId)
    const isFocusShown = focusedIndex >= 0 && screen.isWhollyShown(focusedIndex)
    const heldIndex = isFocusShown ? focusedIndex : screen.findFirstShown()
    this.focusedId = focusedId
    this.heldId = photoIds[heldIndex] ?? null
    this.heldOffset = screen.getOffset(heldIndex)
    this.scrollY = window.scrollY
    this.windowHeight = screen.height
    this.cellHeight = screen.rows.cellHeight
    return screen.findDrawn()
  }

  private getDistance(
    screen: GridScreen,
    photoIds: readonly string[],
    focusedId: string | null,
  ): number {
    if (this.returnPlace) return GridScroller.getScrollToPlace(screen, photoIds, this.returnPlace)
    return focusedId === this.focusedId
      ? this.getScrollToHeld(screen, photoIds)
      : GridScroller.getScrollToFocused(screen, photoIds, focusedId)
  }

  /** Puts the held row back at its height, then goes on to the photos compared if none shows. */
  private static getScrollToPlace(
    screen: GridScreen,
    photoIds: readonly string[],
    place: GridPlace,
  ): number {
    const heldId = place.findHeld(photoIds)
    if (heldId === null) return 0
    const distance = screen.getOffset(photoIds.indexOf(heldId)) - place.held.offset
    const compared = place.findCompared(photoIds).map((id) => photoIds.indexOf(id))
    const isInPlace =
      compared.length === 0 || compared.some((index) => screen.isPartlyShownAfter(distance, index))
    if (isInPlace) return distance
    return distance + screen.getScrollTo(screen.getOffset(compared[0]) - distance)
  }

  private static getScrollToFocused(
    screen: GridScreen,
    photoIds: readonly string[],
    focusedId: string | null,
  ): number {
    if (focusedId === null) return 0
    const index = photoIds.indexOf(focusedId)
    return screen.getScrollTo(screen.getOffset(index), screen.rows.getHeadingHeight(index))
  }

  private getScrollToHeld(screen: GridScreen, photoIds: readonly string[]): number {
    const index = this.heldId === null ? -1 : photoIds.indexOf(this.heldId)
    if (index < 0) return 0
    const offset = screen.getOffset(index)
    // A scroll whose event is still to come changes the offset, but not the place on the page.
    const moved = offset + window.scrollY - this.heldOffset - this.scrollY
    if (Math.abs(moved) < 1 && this.isSameSize(screen)) return 0
    // At the very top, a header that grows would otherwise be scrolled away.
    const distance = window.scrollY === 0 ? 0 : offset - this.getNewHeldOffset(screen)
    if (this.heldId !== this.focusedId) return distance
    return distance + screen.getScrollTo(offset - distance)
  }

  private isSameSize({ height, rows }: GridScreen): boolean {
    return height === this.windowHeight && rows.cellHeight === this.cellHeight
  }

  /** Keeps the same share of a cut off cell in sight, since a shorter cell could be scrolled away. */
  private getNewHeldOffset({ rows }: GridScreen): number {
    if (this.heldOffset >= 0) return this.heldOffset
    return (this.heldOffset * rows.cellHeight) / this.cellHeight
  }
}

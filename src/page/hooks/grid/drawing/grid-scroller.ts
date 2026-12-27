import type { DrawnPhotos } from './drawn-photos'
import { GridScreen } from './grid-screen'

/** Scrolls the page to a new focus, and otherwise holds one photo at its height on screen. */
export class GridScroller {
  private focusedId: string | null = null
  private heldId: string | null = null
  private heldOffset = 0
  private scrollY = 0
  private windowHeight = 0

  /** After a render or a resize: scrolls where needed, and returns what to draw there. */
  settle(list: HTMLElement, photoIds: readonly string[], focusedId: string | null): DrawnPhotos {
    const screen = GridScreen.measure(list, photoIds.length)
    const distance =
      focusedId === this.focusedId
        ? this.getScrollToHeld(screen, photoIds)
        : GridScroller.getScrollToFocused(screen, photoIds, focusedId)
    if (Math.abs(distance) >= 1) window.scrollBy(0, distance)
    return this.follow(list, photoIds, focusedId)
  }

  /** After the user scrolls: moves nothing, and returns what to draw. */
  follow(list: HTMLElement, photoIds: readonly string[], focusedId: string | null): DrawnPhotos {
    const screen = GridScreen.measure(list, photoIds.length)
    const focusedIndex = focusedId === null ? -1 : photoIds.indexOf(focusedId)
    const isFocusShown = focusedIndex >= 0 && screen.isWhollyShown(focusedIndex)
    const heldIndex = isFocusShown ? focusedIndex : screen.findFirstShown()
    this.focusedId = focusedId
    this.heldId = photoIds[heldIndex] ?? null
    this.heldOffset = screen.getOffset(heldIndex)
    this.scrollY = window.scrollY
    this.windowHeight = screen.height
    return screen.findDrawn()
  }

  private static getScrollToFocused(
    screen: GridScreen,
    photoIds: readonly string[],
    focusedId: string | null,
  ): number {
    if (focusedId === null) return 0
    return screen.getScrollTo(screen.getOffset(photoIds.indexOf(focusedId)))
  }

  private getScrollToHeld(screen: GridScreen, photoIds: readonly string[]): number {
    const index = this.heldId === null ? -1 : photoIds.indexOf(this.heldId)
    if (index < 0) return 0
    const offset = screen.getOffset(index)
    // A scroll whose event is still to come changes the offset, but not the place on the page.
    const moved = offset + window.scrollY - this.heldOffset - this.scrollY
    if (Math.abs(moved) < 1 && screen.height === this.windowHeight) return 0
    // At the very top, a toolbar that grows would otherwise scroll the header away.
    const distance = window.scrollY === 0 ? 0 : offset - this.heldOffset
    if (this.heldId !== this.focusedId) return distance
    return distance + screen.getScrollTo(offset - distance)
  }
}

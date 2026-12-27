import { DEFAULT_GAP_SECONDS } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import type { Shortcuts } from '../use-shortcuts'

interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  selectTo(photoId: string): void
  clear(): void
}

export interface ScreenOpeners {
  onCompare: () => void
  onReview: () => void
  onView: (photoId: string) => void
}

/** What each key, button and click in the album grid does. */
export class GridActions {
  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
    private readonly gapText: string,
    private readonly screens: ScreenOpeners,
  ) {}

  groupByTime(): void {
    const gapSeconds = Number(this.gapText)
    this.session.update((state) =>
      state.groupByTime(gapSeconds > 0 ? gapSeconds : DEFAULT_GAP_SECONDS),
    )
  }

  groupSelected(): void {
    this.session.update((state) => state.groupByHand([...this.selection.selectedIds]))
    this.selection.clear()
  }

  compare(focusedId: string | null): void {
    const index = this.session.state.findGroupIndexToCompare(focusedId)
    if (index === null || this.session.isTrashing) return
    this.session.update((state) => state.selectGroup(index))
    this.screens.onCompare()
  }

  handleClick(photoId: string, action: string | undefined, isShifted: boolean): void {
    if (action === 'pick') this.togglePick(photoId)
    else if (action === 'group') this.selectGroupOf(photoId)
    else if (action === 'view') this.screens.onView(photoId)
    else if (isShifted) this.selection.selectTo(photoId)
    else this.selection.toggle(photoId)
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    const shortcuts = {
      g: () => this.groupSelected(),
      a: () => this.groupByTime(),
      Enter: () => this.compare(focusedId),
      r: () => this.review(),
      Escape: () => this.selection.clear(),
    }
    if (focusedId === null) return shortcuts
    return {
      ...shortcuts,
      p: () => this.togglePick(focusedId),
      ' ': () => this.selection.toggle(focusedId),
      f: () => this.screens.onView(focusedId),
    }
  }

  /** With nothing picked, reviewing the unpicked would offer to delete the whole album. */
  private review(): void {
    if (this.session.state.album.pickedIds.size > 0) this.screens.onReview()
  }

  private togglePick(photoId: string): void {
    void this.session.setPicked(photoId, !this.session.state.album.pickedIds.has(photoId))
  }

  private selectGroupOf(photoId: string): void {
    this.session.update((state) =>
      state.selectGroup(state.groups.findIndex(({ photoIds }) => photoIds.includes(photoId))),
    )
  }
}

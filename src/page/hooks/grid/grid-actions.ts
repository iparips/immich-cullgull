import { DEFAULT_GAP_SECONDS } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import type { Shortcuts } from '../use-shortcuts'

interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  clear(): void
}

/** What each key, button and click in the album grid does. */
export class GridActions {
  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
    private readonly gapText: string,
    private readonly onCompare: () => void,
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

  handleClick(photoId: string, action: string | undefined): void {
    if (action === 'pick') this.togglePick(photoId)
    else if (action === 'group') this.selectGroupOf(photoId)
    else this.selection.toggle(photoId)
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    const shortcuts = {
      g: () => this.groupSelected(),
      a: () => this.groupByTime(),
      Enter: () => this.compare(),
      Escape: () => this.selection.clear(),
    }
    if (focusedId === null) return shortcuts
    return {
      ...shortcuts,
      p: () => this.togglePick(focusedId),
      ' ': () => this.selection.toggle(focusedId),
    }
  }

  private compare(): void {
    if (this.session.state.getCurrentGroup()) this.onCompare()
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

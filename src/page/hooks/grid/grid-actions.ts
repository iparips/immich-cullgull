import { DEFAULT_GAP_SECONDS } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { CullShortcuts } from '../shortcuts/cull-shortcuts'
import type { Shortcuts } from '../shortcuts/use-shortcuts'

interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  selectTo(photoId: string): void
  clear(): void
}

interface Grouping {
  gapText: string
  /** Null to group the photos of every year. */
  year: number | null
}

export interface ScreenOpeners {
  onCompare: (groupIds: readonly string[]) => void
  onView: (photoIds: readonly string[]) => void
  onToggleUnpicked: () => void
}

/** What each key, button and click in the album grid does. */
export class GridActions {
  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
    private readonly grouping: Grouping,
    private readonly screens: ScreenOpeners,
  ) {}

  groupByTime(): void {
    const gapSeconds = Number(this.grouping.gapText)
    this.session.update((state) =>
      state.groupByTime(gapSeconds > 0 ? gapSeconds : DEFAULT_GAP_SECONDS, this.grouping.year),
    )
  }

  groupSelected(): void {
    this.session.update((state) => state.groupByHand([...this.selection.selectedIds]))
    this.selection.clear()
  }

  /** Shows the selected photos, or the focused one when none is selected. */
  view(focusedId: string | null): void {
    const selectedIds = [...this.selection.selectedIds]
    if (selectedIds.length > 0) this.screens.onView(selectedIds)
    else if (focusedId !== null) this.screens.onView([focusedId])
  }

  /** Opens the current group, or else the first. */
  compareGroup(): void {
    const group = this.session.state.selectAnyGroup().getCurrentGroup()
    if (group === null || this.session.isMoving) return
    this.session.update((state) => state.selectAnyGroup())
    this.screens.onCompare(group.photoIds)
  }

  handleClick(photoId: string, action: string | undefined, isShifted: boolean): void {
    if (action === 'pick') void this.session.toggleMark(photoId, 'picked')
    else if (action === 'cull') void this.session.toggleMark(photoId, 'culled')
    else if (action === 'group') this.selectGroupOf(photoId)
    else if (isShifted) this.selection.selectTo(photoId)
    else this.selection.toggle(photoId)
  }

  /** Opens that photo alone, whatever is selected. Its two clicks leave the selection as it was. */
  handleDoubleClick(photoId: string, action: string | undefined): void {
    if (action === undefined) this.screens.onView([photoId])
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    const shortcuts = {
      g: () => this.groupSelected(),
      a: () => this.groupByTime(),
      Enter: () => this.openSelectionOrGroup(),
      r: () => this.screens.onToggleUnpicked(),
      Escape: () => this.selection.clear(),
    }
    if (focusedId === null) return shortcuts
    return {
      ...shortcuts,
      p: () => void this.session.toggleMark(focusedId, 'picked'),
      ...CullShortcuts.build(this.session, this.getSelectedOrFocused(focusedId)),
      ' ': () => this.selection.toggle(focusedId),
      f: () => this.view(focusedId),
    }
  }

  /** One selected photo does not count, so that X acts on the focused photo, as P does. */
  private getSelectedOrFocused(focusedId: string): string[] {
    const { selectedIds } = this.selection
    return selectedIds.size > 1 ? [...selectedIds] : [focusedId]
  }

  private openSelectionOrGroup(): void {
    if (this.selection.selectedIds.size > 0) this.view(null)
    else this.compareGroup()
  }

  private selectGroupOf(photoId: string): void {
    this.session.update((state) =>
      state.selectGroup(state.groups.findIndex(({ photoIds }) => photoIds.includes(photoId))),
    )
  }
}

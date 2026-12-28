import type { CullSession } from '../../session/cull-session'
import { GroupOpener } from '../group-opener'

export interface ScreenOpeners {
  onCompare: (groupIds: readonly string[]) => void
  onView: (photoIds: readonly string[]) => void
  onSummarise: (photoIds: readonly string[]) => void
}

/** What Open, Compare and Enter open from the grid. */
export class GridOpener {
  /** The group that "Compare group" opens, or null with no groups. */
  readonly groupIndex: number | null
  readonly isEnterForGroup: boolean
  /** Whether there are selected photos, a key to send them with, and no move under way. */
  readonly canSummarise: boolean

  constructor(
    private readonly session: CullSession,
    private readonly selectedIds: ReadonlySet<string>,
    private readonly focusedId: string | null,
    private readonly screens: ScreenOpeners,
  ) {
    this.groupIndex = session.state.findGroupToOpen(focusedId)
    this.isEnterForGroup = selectedIds.size === 0 && this.groupIndex !== null
    this.canSummarise = selectedIds.size > 0 && session.hasMistralKey && !session.isMoving
  }

  /** Shows the selected photos, or the focused one when none is selected. */
  viewPhotos(): void {
    if (this.selectedIds.size > 0) this.screens.onView([...this.selectedIds])
    else if (this.focusedId !== null) this.viewAlone(this.focusedId)
  }

  viewAlone(photoId: string): void {
    this.screens.onView([photoId])
  }

  compareGroup(): void {
    GroupOpener.open(this.session, this.groupIndex, this.screens.onCompare)
  }

  /** Sends the selected photos to be read, or does nothing when they cannot be. */
  summarise(): void {
    if (this.canSummarise) this.screens.onSummarise([...this.selectedIds])
  }

  openWithEnter(): void {
    if (this.isEnterForGroup) this.compareGroup()
    else this.viewPhotos()
  }
}

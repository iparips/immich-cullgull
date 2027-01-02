import type { ToggledMark } from '../../../wire/models/photo-mark'
import type { CullSession } from '../../session/cull-session'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import type { PhotoSelection } from '../../../../shared/photo-grid'

/**
 * Does what the console asks for to the selected photos. Picking them leaves them selected.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class SelectionActions {
  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
  ) {}

  group(): void {
    this.session.update((state) => state.groupByHand([...this.selection.selectedIds]))
    this.selection.clear()
  }

  /** How many groups the selected photos are in. */
  countGroups(): number {
    return this.session.state.findGroupsOf([...this.selection.selectedIds]).length
  }

  /** Keeps the photos, and the selection, so that they can be grouped again at once. */
  deleteGroups(): void {
    this.session.update((state) => state.deleteGroupsOf([...this.selection.selectedIds]))
  }

  /** Leaves alone a photo that is picked already. */
  pick(): void {
    this.toggle('picked', this.findUnmarked('picked'))
  }

  /** Clears the selection, ready for the next photos, unless one of it was not culled. */
  cull(photoIds: readonly string[] = [...this.selection.selectedIds]): void {
    if (this.session.isMoving) return
    void this.session.cull(photoIds)
    const culledIds = new Set(photoIds)
    if ([...this.selection.selectedIds].every((id) => culledIds.has(id))) this.selection.clear()
  }

  unpick(): void {
    this.toggle('picked', this.findPicked())
  }

  /** Makes them all favourites, or none once they all are. */
  toggleFavourites(photoIds: readonly string[]): void {
    const { album } = this.session.state
    const others = photoIds.filter((id) => !album.isFavourite(id))
    const toChange = others.length > 0 ? others : photoIds
    toChange.forEach((id) => void this.session.toggleFavourite(id))
  }

  buildArchive(): MoveAction {
    return new MoveActionFactory(this.session).buildArchiveSelected([...this.selection.selectedIds])
  }

  hasUnpicked(): boolean {
    return this.findUnmarked('picked').length > 0
  }

  hasUnculled(): boolean {
    return this.findUnmarked('culled').length > 0
  }

  hasPicked(): boolean {
    return this.findPicked().length > 0
  }

  private findUnmarked(mark: ToggledMark): string[] {
    const { album } = this.session.state
    return [...this.selection.selectedIds].filter((id) => album.getMark(id) !== mark)
  }

  private findPicked(): string[] {
    const { pickedIds } = this.session.state.album
    return [...this.selection.selectedIds].filter((id) => pickedIds.has(id))
  }

  private toggle(mark: ToggledMark, photoIds: readonly string[]): void {
    photoIds.forEach((id) => void this.session.toggleMark(id, mark))
  }
}

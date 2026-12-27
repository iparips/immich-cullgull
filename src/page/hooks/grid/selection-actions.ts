import type { ToggledMark } from '../../../wire/models/photo-mark'
import type { CullSession } from '../../session/cull-session'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import type { PhotoSelection } from './use-photo-selection'

/** What the console does to the selected photos. Marking them leaves them selected. */
export class SelectionActions {
  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
  ) {}

  group(): void {
    this.session.update((state) => state.groupByHand([...this.selection.selectedIds]))
    this.selection.clear()
  }

  /** Leaves alone a photo that is picked already. */
  pick(): void {
    this.toggle('picked', this.findUnmarked('picked'))
  }

  /** Leaves alone a photo that is culled already. */
  cull(): void {
    this.toggle('culled', this.findUnmarked('culled'))
  }

  unpick(): void {
    this.toggle('picked', this.findPicked())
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

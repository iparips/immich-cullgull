import { GroupRest } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import type { Shortcuts } from '../shortcuts/use-shortcuts'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../shortcuts/zoom-shortcuts'
import type { Comparison } from './comparison'

/** What each key and button in the side-by-side view does. */
export class CompareActions {
  readonly rest: GroupRest
  /** The unpicked, the culled, then the marked. */
  readonly moveActions: readonly MoveAction[]

  constructor(
    private readonly session: CullSession,
    private readonly comparison: Comparison,
    private readonly controls: ViewportControls,
    private readonly onClose: () => void,
  ) {
    this.rest = GroupRest.build(comparison.photoIds, session.state.album)
    this.moveActions = CompareActions.buildMoveActions(session, comparison)
  }

  togglePick(photoId: string): void {
    void this.session.toggleMark(photoId, 'picked')
  }

  toggleCull(photoId: string): void {
    void this.session.toggleMark(photoId, 'culled')
  }

  toggleArchive(photoId: string): void {
    void this.session.toggleMark(photoId, 'to-archive')
  }

  /** Takes the cull off every photo here, so that they show again. */
  bringBackCulled(): void {
    const { culledIds } = this.session.state.album
    const culledHere = this.comparison.photoIds.filter((id) => culledIds.has(id))
    culledHere.forEach((id) => this.toggleCull(id))
  }

  takeOut(photoId: string): void {
    this.comparison.takeOut(photoId)
  }

  openNext(): void {
    this.comparison.openNext()
  }

  close(): void {
    this.comparison.leave()
    this.onClose()
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    return {
      ...ZoomShortcuts.build(this.controls),
      ...(focusedId === null ? {} : this.buildPhotoShortcuts(focusedId)),
      'Shift+X': () => this.bringBackCulled(),
      'Shift+D': () => this.moveActions[0].run(),
      n: () => this.openNext(),
      Escape: () => this.close(),
    }
  }

  private buildPhotoShortcuts(photoId: string): Shortcuts {
    return {
      p: () => this.togglePick(photoId),
      x: () => this.toggleCull(photoId),
      'Shift+A': () => this.toggleArchive(photoId),
      u: () => this.takeOut(photoId),
    }
  }

  private static buildMoveActions(session: CullSession, comparison: Comparison): MoveAction[] {
    const factory = new MoveActionFactory(session)
    const { photoIds } = comparison
    return [
      factory.buildTrashUnpicked(photoIds, () => comparison.trashUnpicked(), ' (Shift+D)'),
      factory.buildTrashCulled(photoIds),
      factory.buildArchiveMarked(photoIds),
    ]
  }
}

import { GroupRest } from '../../../culling'
import type { ToggledMark } from '../../../wire/models/photo-mark'
import type { CullSession } from '../../session/cull-session'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import { Shortcut } from '../shortcuts/shortcut'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../shortcuts/zoom-shortcuts'
import type { Comparison } from './comparison'

/** What each key and button in the side-by-side view does. */
export class CompareActions {
  readonly rest: GroupRest
  /** Deletes the unpicked, then the culled. */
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

  toggleMark(photoId: string, mark: ToggledMark): void {
    void this.session.toggleMark(photoId, mark)
  }

  toggleFavourite(photoId: string): void {
    void this.session.toggleFavourite(photoId)
  }

  buildArchive(photoId: string | null): MoveAction {
    return new MoveActionFactory(this.session).buildArchivePhoto(
      photoId,
      (id) => void this.session.archivePhotos([id]),
    )
  }

  /** Takes the cull off every photo here, so that they show again. */
  bringBackCulled(): void {
    const { culledIds } = this.session.state.album
    const culledHere = this.comparison.photoIds.filter((id) => culledIds.has(id))
    culledHere.forEach((id) => this.toggleMark(id, 'culled'))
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

  buildShortcuts(focusedId: string | null): readonly Shortcut[] {
    const nextGroup = new Shortcut('Next group', { n: () => this.openNext() })
    return [
      ...(focusedId === null ? [] : this.buildPhotoShortcuts(focusedId)),
      new Shortcut('Bring back the culled', { 'Shift+X': () => this.bringBackCulled() }),
      new Shortcut('Delete the unpicked', { 'Shift+D': () => this.moveActions[0].run() }),
      ...(this.comparison.isGroup ? [nextGroup] : []),
      ...ZoomShortcuts.build(this.controls),
      new Shortcut('Back to the grid', { Escape: () => this.close() }),
    ]
  }

  private buildPhotoShortcuts(photoId: string): readonly Shortcut[] {
    return [
      new Shortcut('Pick or unpick', { p: () => this.toggleMark(photoId, 'picked') }),
      new Shortcut('Cull', { x: () => this.toggleMark(photoId, 'culled') }),
      new Shortcut('Take out of the group or view', { u: () => this.takeOut(photoId) }),
      new Shortcut('Make a favourite, or undo it', { f: () => this.toggleFavourite(photoId) }),
      new Shortcut('Archive', { 'Shift+A': () => this.buildArchive(photoId).run() }),
    ]
  }

  private static buildMoveActions(session: CullSession, comparison: Comparison): MoveAction[] {
    const factory = new MoveActionFactory(session)
    const { photoIds } = comparison
    return [
      factory.buildTrashUnpicked(photoIds, () => comparison.trashUnpicked(), ' (Shift+D)'),
      factory.buildTrashCulled(photoIds),
    ]
  }
}

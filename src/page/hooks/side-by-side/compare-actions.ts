import { GroupRest } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'
import type { Shortcuts } from '../use-shortcuts'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../zoom-shortcuts'
import type { Comparison } from './comparison'

/** What each key and button in the side-by-side view does. */
export class CompareActions {
  readonly rest: GroupRest

  constructor(
    private readonly session: CullSession,
    private readonly comparison: Comparison,
    private readonly controls: ViewportControls,
    private readonly onClose: () => void,
  ) {
    this.rest = GroupRest.build(comparison.photoIds, session.state.album)
  }

  findDeleteBlocker(): string | null {
    const { photoIds, keeperIds } = this.rest
    const planned = { photoCount: photoIds.length, keeperCount: keeperIds.length }
    return DeleteBlocker.findReason(this.session, planned)
  }

  deleteRest(): void {
    if (this.findDeleteBlocker() === null) this.comparison.trashRest()
  }

  togglePick(photoId: string): void {
    void this.session.toggleMark(photoId, 'picked')
  }

  toggleCull(photoId: string): void {
    void this.session.toggleMark(photoId, 'culled')
  }

  toggleArchive(photoId: string): void {
    void this.session.toggleMark(photoId, 'archived')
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

  moveOn(): void {
    this.comparison.moveOn()
  }

  close(): void {
    this.moveOn()
    this.onClose()
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    return {
      ...ZoomShortcuts.build(this.controls),
      ...(focusedId === null ? {} : this.buildPhotoShortcuts(focusedId)),
      'Shift+C': () => this.bringBackCulled(),
      'Shift+D': () => this.deleteRest(),
      n: () => this.moveOn(),
      Escape: () => this.close(),
    }
  }

  private buildPhotoShortcuts(photoId: string): Shortcuts {
    return {
      p: () => this.togglePick(photoId),
      c: () => this.toggleCull(photoId),
      'Shift+A': () => this.toggleArchive(photoId),
      u: () => this.takeOut(photoId),
    }
  }
}

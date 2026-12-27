import { GroupRest, type PhotoGroup } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'
import type { Shortcuts } from '../use-shortcuts'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../zoom-shortcuts'

/** What each key and button in the side-by-side view does. */
export class CompareActions {
  readonly rest: GroupRest

  constructor(
    private readonly session: CullSession,
    private readonly group: PhotoGroup,
    private readonly controls: ViewportControls,
    private readonly onClose: () => void,
  ) {
    this.rest = GroupRest.buildFromGroup(group, session.state.album.pickedIds)
  }

  findDeleteBlocker(): string | null {
    const { photoIds, keeperIds } = this.rest
    const planned = { photoCount: photoIds.length, keeperCount: keeperIds.length }
    return DeleteBlocker.findReason(this.session, planned)
  }

  deleteRest(): void {
    if (this.findDeleteBlocker() === null) void this.session.trashRestOfGroup()
  }

  togglePick(photoId: string): void {
    void this.session.setPicked(photoId, !this.session.state.album.pickedIds.has(photoId))
  }

  hide(photoId: string): void {
    this.replaceGroup(this.group.hide(photoId))
  }

  showAll(): void {
    this.replaceGroup(this.group.showAll())
  }

  ungroup(photoId: string): void {
    this.replaceGroup(this.group.remove([photoId]))
  }

  moveOn(): void {
    void this.session.moveOn()
  }

  close(): void {
    this.moveOn()
    this.onClose()
  }

  buildShortcuts(focusedId: string | null): Shortcuts {
    return {
      ...ZoomShortcuts.build(this.controls),
      ...(focusedId === null ? {} : this.buildPhotoShortcuts(focusedId)),
      'Shift+H': () => this.showAll(),
      'Shift+D': () => this.deleteRest(),
      n: () => this.moveOn(),
      Escape: () => this.close(),
    }
  }

  private buildPhotoShortcuts(photoId: string): Shortcuts {
    return {
      p: () => this.togglePick(photoId),
      h: () => this.hide(photoId),
      u: () => this.ungroup(photoId),
    }
  }

  private replaceGroup(group: PhotoGroup): void {
    this.session.update((state) => state.replaceCurrentGroup(group))
  }
}

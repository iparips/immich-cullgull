import type { PhotoGroup } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import type { Comparison } from './comparison'

export class GroupComparison implements Comparison {
  readonly isGroup = true
  readonly photoIds: readonly string[]

  constructor(
    private readonly session: CullSession,
    private readonly group: PhotoGroup,
    private readonly onOpenNext: (groupId: string) => void,
  ) {
    this.photoIds = group.photoIds
  }

  takeOut(photoId: string): void {
    this.session.update((state) => state.replaceGroup(this.group.remove([photoId])))
  }

  trashUnpicked(): void {
    void this.session.trashGroupUnpicked(this.group.id)
  }

  leave(): void {
    void this.session.moveOn(this.group.id)
  }

  openNext(): void {
    const { state, isMoving } = this.session
    if (isMoving) return
    const next = state.moveOn(this.group.id).getCurrentGroup()
    if (next) this.onOpenNext(next.id)
    void this.session.moveOn(this.group.id)
  }
}

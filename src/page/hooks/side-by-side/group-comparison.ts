import type { PhotoGroup } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import type { Comparison } from './comparison'

export class GroupComparison implements Comparison {
  readonly isGroup = true
  readonly photoIds: readonly string[]

  constructor(
    private readonly session: CullSession,
    private readonly group: PhotoGroup,
  ) {
    this.photoIds = group.photoIds
  }

  takeOut(photoId: string): void {
    this.session.update((state) => state.replaceCurrentGroup(this.group.remove([photoId])))
  }

  trashRest(): void {
    void this.session.trashRestOfGroup()
  }

  moveOn(): void {
    void this.session.moveOn()
  }
}

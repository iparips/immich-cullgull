import type { CullSession } from '../../session/cull-session'
import type { Comparison } from './comparison'

/** Photos selected in the grid. Comparing them leaves every group as it is. */
export class SelectionComparison implements Comparison {
  readonly isGroup = false

  constructor(
    private readonly session: CullSession,
    readonly photoIds: readonly string[],
    private readonly onChange: (photoIds: string[]) => void,
  ) {}

  takeOut(photoId: string): void {
    this.onChange(this.photoIds.filter((id) => id !== photoId))
  }

  trashRest(): void {
    void this.session.trashRestOf(this.photoIds)
  }

  moveOn(): void {}
}

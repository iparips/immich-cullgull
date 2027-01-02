import type { CullSession } from '../../session/cull-session'
import type { Comparison } from './comparison'

/**
 * Compares photos selected in the grid, and leaves every group as it is.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class SelectionComparison implements Comparison {
  readonly isGroup = false

  constructor(
    private readonly session: CullSession,
    readonly photoIds: readonly string[],
    private readonly onChange: (photoIds: string[]) => void,
    private readonly onClose: () => void,
  ) {}

  takeOut(photoId: string): void {
    this.onChange(this.photoIds.filter((id) => id !== photoId))
  }

  trashUnpicked(): void {
    void this.session.trashUnpicked(this.photoIds).then((haveAllMoved) => {
      if (haveAllMoved) this.onClose()
    })
  }

  leave(): void {}

  openNext(): void {}
}

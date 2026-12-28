import type { CullAlbum } from '../../../culling'
import { CullStep } from '../moves/cull-step'
import type { PhotoMove } from '../moves/photo-move'

export type UndoStep = PhotoMove | CullStep

/** The culls, deletes and archives made since the album was opened, the latest last. */
export class UndoHistory {
  constructor(private readonly steps: readonly UndoStep[] = []) {}

  /** One press culls, archives or deletes, and never two of them. */
  static describe(step: UndoStep): string {
    if (step instanceof CullStep) return `cull of ${step.photos.length}`
    const { archivedIds, trashedIds } = step
    return archivedIds.length > 0
      ? `archive of ${archivedIds.length}`
      : `delete of ${trashedIds.length}`
  }

  add(step: UndoStep): UndoHistory {
    return new UndoHistory([...this.steps, step])
  }

  /** Passes over culls since taken off. A cull whose undo could not be saved thus comes up again. */
  findLast(album: CullAlbum): UndoStep | null {
    const left = this.steps.map((step) =>
      step instanceof CullStep ? step.keepCulled(album) : step,
    )
    return left.filter((step) => step !== null).at(-1) ?? null
  }

  /** Leaves out the move and everything after it. */
  dropFrom(move: PhotoMove): UndoHistory {
    return new UndoHistory(this.steps.slice(0, this.steps.indexOf(move)))
  }
}

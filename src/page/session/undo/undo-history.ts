import type { CullAlbum } from '../../../culling'
import { AlbumRemoval } from '../albums/album-removal'
import { CullStep } from '../moves/cull-step'
import type { PhotoMove } from '../moves/photo-move'

export type UndoStep = PhotoMove | CullStep | AlbumRemoval

/** The culls, deletes, archives and removals since the album was opened, the latest last. */
export class UndoHistory {
  constructor(private readonly steps: readonly UndoStep[] = []) {}

  /** One press culls, archives, deletes or takes out of an album, and never two of them. */
  static describe(step: UndoStep): string {
    if (step instanceof CullStep) return `cull of ${step.photos.length}`
    if (step instanceof AlbumRemoval) return `removal of ${step.photoIds.length}`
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

  /** Leaves out the move and the culls after it. A removal made since stays. */
  dropFrom(move: PhotoMove): UndoHistory {
    const index = this.steps.indexOf(move)
    const removalsSince = this.steps.slice(index).filter((step) => step instanceof AlbumRemoval)
    return new UndoHistory([...this.steps.slice(0, index), ...removalsSince])
  }

  /** Takes these photos out of every removal from the album. */
  dropRemoved(albumId: string, photoIds: readonly string[]): UndoHistory {
    const left = this.steps.map((step) =>
      step instanceof AlbumRemoval && step.album.id === albumId ? step.without(photoIds) : step,
    )
    return new UndoHistory(left.filter((step) => step !== null))
  }
}

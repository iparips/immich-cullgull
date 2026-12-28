import type { CullAlbum } from '../../../culling'
import { AlbumRemoval } from '../albums/album-removal'
import { CropStep } from '../crops/crop-step'
import { CullStep } from '../moves/cull-step'
import type { PhotoMove } from '../moves/photo-move'

export type UndoStep = PhotoMove | CullStep | AlbumRemoval | CropStep

/** The culls, deletes, archives, removals and crops since the album was opened, the latest last. */
export class UndoHistory {
  constructor(private readonly steps: readonly UndoStep[] = []) {}

  /** One press does one kind of thing, and never two of them. */
  static describe(step: UndoStep): string {
    if (step instanceof CullStep) return `cull of ${step.photos.length}`
    if (step instanceof AlbumRemoval) return `removal of ${step.photoIds.length}`
    if (step instanceof CropStep) return 'crop'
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

  /** Leaves out the step and the culls after it. A removal made since stays. */
  dropFrom(undone: PhotoMove | CropStep): UndoHistory {
    const index = this.steps.indexOf(undone)
    const removalsSince = this.steps.slice(index).filter((step) => step instanceof AlbumRemoval)
    return new UndoHistory([...this.steps.slice(0, index), ...removalsSince])
  }

  /** The step whose crop made the photo, if one did. */
  findReplacement(photoId: string): CropStep | null {
    const isMaker = (step: UndoStep): step is CropStep =>
      step instanceof CropStep && step.request.kind === 'replacement' && step.photoId === photoId
    return this.steps.find(isMaker) ?? null
  }

  /** Puts the crop last, as if just made. A removal made since leaves out its photo, which goes. */
  renew(crop: CropStep, renewed: CropStep): UndoHistory {
    const left = this.steps
      .filter((step) => step !== crop)
      .map((step) => (step instanceof AlbumRemoval ? step.without([crop.photoId]) : step))
    return new UndoHistory([...left.filter((step) => step !== null), renewed])
  }

  /** Takes these photos out of every removal from the album. */
  dropRemoved(albumId: string, photoIds: readonly string[]): UndoHistory {
    const left = this.steps.map((step) =>
      step instanceof AlbumRemoval && step.album.id === albumId ? step.without(photoIds) : step,
    )
    return new UndoHistory(left.filter((step) => step !== null))
  }
}

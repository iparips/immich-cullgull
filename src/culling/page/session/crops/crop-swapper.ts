import { PhotoReplacement } from '../../../rules'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type {
  CropOutcome,
  CropRequest,
  CropUndoRequest,
  UndoneCrop,
} from '../../../wire/models/crops/crop-requests'
import { TIMELINE_ID } from '../../../../shared/wire/models/timeline'
import { AlbumChange } from '../albums/album-change'
import type { CullSessionRepository } from '../cull-session-repository'
import { CropRepository } from './crop-repository'
import { CropStep } from './crop-step'

const VIEW_ONLY = 'You may only view this album, so the new photo is not in it.'

/**
 * Shows what a crop, or undoing one, left in Immich. Each in one change, so the view is drawn
 * once.
 *
 * Externals:
 * - Browser localStorage: reads, writes
 */
export class CropSwapper {
  private readonly cropRepository = new CropRepository()

  constructor(
    private readonly openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** The request's mark is the original's. A new photo does not take a cull. */
  swapIn(photoId: string, outcome: CropOutcome, { frame, mark }: CropRequest): void {
    const { photo, undo } = outcome
    const isShown = undo.kind === 'edit' || this.isInOpenAlbum(undo.original.albums)
    this.nameOnCards(photo.id, undo)
    const { state, history, replacedPhotos } = this.sessionRepository.get()
    const step = new CropStep(photo.id, undo, frame)
    const newMark = undo.kind === 'replacement' && mark === 'culled' ? 'none' : mark
    this.sessionRepository.change({
      state: isShown
        ? new PhotoReplacement(photoId, photo, newMark).applyTo(state)
        : state.replaceAlbum(state.album.remove([photoId])),
      history: history.add(step),
      earlierCrops: this.keep(step),
      replacedPhotos: isShown ? replacedPhotos.replace(photoId, photo.id) : replacedPhotos,
      message: CropSwapper.describe(outcome, isShown),
    })
  }

  /** False when the open album does not hold the cropped photo. */
  swapBack(step: CropStep, { photo }: UndoneCrop): boolean {
    const { state, history, replacedPhotos } = this.sessionRepository.get()
    const mark = step.getMarkAfterUndo(state.album)
    this.sessionRepository.change({
      state: new PhotoReplacement(step.photoId, photo, mark).applyTo(state),
      history: history.dropFrom(step),
      earlierCrops: this.drop(step),
      replacedPhotos: replacedPhotos.replace(step.photoId, photo.id),
    })
    return state.album.photos.some(({ id }) => id === step.photoId)
  }

  private keep(step: CropStep): ReadonlyMap<string, CropStep> {
    const { earlierCrops } = this.sessionRepository.get()
    if (step.request.kind === 'edit') return earlierCrops
    this.cropRepository.add(step)
    return new Map([...earlierCrops, [step.photoId, step]])
  }

  private drop({ photoId, request }: CropStep): ReadonlyMap<string, CropStep> {
    const { earlierCrops } = this.sessionRepository.get()
    if (request.kind === 'edit') return earlierCrops
    this.cropRepository.remove(photoId)
    return new Map([...earlierCrops].filter(([id]) => id !== photoId))
  }

  private isInOpenAlbum(albums: readonly NamedAlbum[]): boolean {
    return this.openAlbumId === TIMELINE_ID || albums.some(({ id }) => id === this.openAlbumId)
  }

  /** The cards leave out the open album. */
  private nameOnCards(photoId: string, undo: CropUndoRequest): void {
    if (undo.kind === 'edit') return
    undo.original.albums
      .filter(({ id }) => id !== this.openAlbumId)
      .forEach((album) =>
        this.sessionRepository.applyAlbumChange(new AlbumChange(album, [photoId], true)),
      )
  }

  private static describe({ photo, undo, failure }: CropOutcome, isShown: boolean): string | null {
    if (undo.kind === 'edit') return failure
    const texts = [
      failure === null
        ? `Saved as ${photo.fileName}. The original is in Immich's archive.`
        : `Saved as ${photo.fileName}. ${failure}`,
      isShown ? '' : VIEW_ONLY,
    ]
    return texts.filter(Boolean).join(' ')
  }
}

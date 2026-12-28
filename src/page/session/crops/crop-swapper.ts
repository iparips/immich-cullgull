import { PhotoReplacement } from '../../../culling'
import type { NamedAlbum } from '../../../wire/models/album-summary'
import type {
  CropOutcome,
  CropUndoRequest,
  UndoneCrop,
} from '../../../wire/models/crops/crop-requests'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import { TIMELINE_ID } from '../../../wire/models/timeline'
import { AlbumChange } from '../albums/album-change'
import type { CullSessionRepository } from '../cull-session-repository'
import { CropStep } from './crop-step'

const VIEW_ONLY = 'You may only view this album, so the new photo is not in it.'

/** Shows what a crop, or undoing one, left in Immich. Each in one change, so the view is drawn once. */
export class CropSwapper {
  constructor(
    private readonly openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** The mark is the original's. A new photo does not take a cull. */
  swapIn(photoId: string, outcome: CropOutcome, mark: PhotoMark): void {
    const { photo, undo } = outcome
    const isShown = undo.kind === 'edit' || this.isInOpenAlbum(undo.original.albums)
    this.nameOnCards(photo.id, undo)
    const { state, history, replacedPhotos } = this.sessionRepository.get()
    const newMark = undo.kind === 'replacement' && mark === 'culled' ? 'none' : mark
    this.sessionRepository.change({
      state: isShown
        ? new PhotoReplacement(photoId, photo, newMark).applyTo(state)
        : state.replaceAlbum(state.album.remove([photoId])),
      history: history.add(new CropStep(photo.id, undo)),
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
      replacedPhotos: replacedPhotos.replace(step.photoId, photo.id),
    })
    return state.album.photos.some(({ id }) => id === step.photoId)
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

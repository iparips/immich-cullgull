import type { ReplacedOriginal } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { SessionContents } from '../cull-session'
import { CropStep } from './crop-step'

/** The crop that made a photo since the album was opened, which can be made again from its original. */
export class EarlierCrop {
  private constructor(
    readonly step: CropStep,
    private readonly original: ReplacedOriginal,
  ) {}

  /** Null too while Immich's trash is off, since the photo made then could not be taken away. */
  static find({ history, isTrashOn }: SessionContents, photoId: string): EarlierCrop | null {
    const step = isTrashOn ? history.findReplacement(photoId) : null
    return step?.request.kind === 'replacement'
      ? new EarlierCrop(step, step.request.original)
      : null
  }

  get originalId(): string {
    return this.original.photoId
  }

  get frame(): CropFrameValues {
    return this.step.frame
  }

  /** Gives the original the mark, the favourite and the albums that its photo has by now. */
  renewStep({ state, otherAlbums }: SessionContents, openAlbumId: string): CropStep {
    const { photoId, frame } = this.step
    const { albums } = this.original
    const others = otherAlbums?.[photoId] ?? albums.filter(({ id }) => id !== openAlbumId)
    const original = {
      ...this.original,
      albums: [...albums.filter(({ id }) => id === openAlbumId), ...others],
      isFavourite: state.album.isFavourite(photoId),
      mark: state.album.getMark(photoId),
    }
    return new CropStep(photoId, { kind: 'replacement', original }, frame)
  }
}

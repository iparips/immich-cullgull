import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { ReplacedOriginal } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import { TIMELINE_ID } from '../../../../shared/wire/models/timeline'
import type { SessionContents } from '../cull-session'
import { CropStep } from './crop-step'

/** The crop that made a photo, which can be made again from its original. */
export class EarlierCrop {
  private constructor(
    readonly step: CropStep,
    private readonly original: ReplacedOriginal,
  ) {}

  /**
   * Null too while Immich's trash is off, since the photo made then could not be taken away, and
   * for a photo edited since, whose edit would be lost.
   */
  static find(contents: SessionContents, photoId: string): EarlierCrop | null {
    const { earlierCrops, isTrashOn, state } = contents
    const isEdited = state.album.photos.some((photo) => photo.id === photoId && photo.isEdited)
    const step = isTrashOn && !isEdited ? earlierCrops.get(photoId) : null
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
    // The cards leave out the open album, and a photo in no other one.
    const others = otherAlbums
      ? (otherAlbums[photoId] ?? [])
      : albums.filter(({ id }) => id !== openAlbumId)
    const original = {
      ...this.original,
      albums: [...this.findOpenAlbum(openAlbumId), ...others],
      isFavourite: state.album.isFavourite(photoId),
      mark: state.album.getMark(photoId),
    }
    return new CropStep(photoId, { kind: 'replacement', original }, frame)
  }

  /** The photo may have joined it since, which leaves its name unknown here. */
  private findOpenAlbum(openAlbumId: string): NamedAlbum[] {
    if (openAlbumId === TIMELINE_ID) return []
    const known = this.original.albums.find(({ id }) => id === openAlbumId)
    return [known ?? { id: openAlbumId, name: 'the open album' }]
  }
}

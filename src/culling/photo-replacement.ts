import type { Photo } from '../wire/models/photo'
import type { PhotoMark } from '../wire/models/photo-mark'
import { CullAlbum } from './cull-album'
import { CullState } from './cull-state'

/** One photo taking another's place, or its own when only edited. */
export class PhotoReplacement {
  constructor(
    readonly photoId: string,
    readonly photo: Photo,
    readonly mark: PhotoMark,
  ) {}

  /** Changes nothing when the album does not hold photoId. */
  applyTo(state: CullState): CullState {
    if (!state.album.photos.some(({ id }) => id === this.photoId)) return state
    const replaced = new CullState(this.replaceIn(state.album), state.groups, state.currentIndex)
    return replaced.sortPhotos(state.album.order)
  }

  private replaceIn({ photos, marks, lookedAtIds, order }: CullAlbum): CullAlbum {
    const others = photos.filter(({ id }) => id !== this.photoId)
    return new CullAlbum(
      [...others, this.photo],
      marks.setMark(this.photo.id, this.mark),
      lookedAtIds,
      order,
    )
  }
}

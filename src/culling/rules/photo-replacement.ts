import type { Photo } from '../../shared/wire/models/photo'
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
    const groups = state.groups.map((group) => group.replacePhoto(this.photoId, this.photo.id))
    const replaced = new CullState(this.replaceIn(state.album), groups, state.currentIndex)
    return replaced.sortPhotos(state.album.order)
  }

  private replaceIn({ photos, marks, lookedAtIds, order }: CullAlbum): CullAlbum {
    // An undo done twice finds both in the album.
    const goneIds = [this.photoId, this.photo.id]
    const lookedAt = [...lookedAtIds].map((id) => (id === this.photoId ? this.photo.id : id))
    return new CullAlbum(
      [...photos.filter(({ id }) => !goneIds.includes(id)), this.photo],
      marks.remove(goneIds).setMark(this.photo.id, this.mark),
      new Set(lookedAt),
      order,
    )
  }
}

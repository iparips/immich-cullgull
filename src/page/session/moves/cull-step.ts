import type { CullAlbum } from '../../../culling'
import type { PhotoMark } from '../../../wire/models/photo-mark'

interface CulledPhoto {
  photoId: string
  /** What the cull replaced. */
  markBefore: PhotoMark
}

/** The photos that one press culled. */
export class CullStep {
  constructor(readonly photos: readonly CulledPhoto[]) {}

  /** Null when every photo is culled already. */
  static build(photoIds: readonly string[], album: CullAlbum): CullStep | null {
    const photos = photoIds
      .filter((id) => !album.culledIds.has(id))
      .map((photoId) => ({ photoId, markBefore: album.getMark(photoId) }))
    return photos.length === 0 ? null : new CullStep(photos)
  }

  /** Null when none is still culled, so that there is nothing to take back. */
  keepCulled(album: CullAlbum): CullStep | null {
    const photos = this.photos.filter(({ photoId }) => album.culledIds.has(photoId))
    return photos.length === 0 ? null : new CullStep(photos)
  }
}

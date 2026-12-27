import type { Photo } from '../wire/models/photo'

export class CullAlbum {
  constructor(
    readonly photos: readonly Photo[],
    readonly pickedIds: ReadonlySet<string>,
    readonly lookedAtIds: ReadonlySet<string>,
  ) {}

  /** A favourite is picked before anyone has looked at it, so it is still offered beside the rest. */
  getUnculledPhotos(): Photo[] {
    return this.photos.filter(
      ({ id, isVideo, isFavourite }) =>
        !isVideo && !this.lookedAtIds.has(id) && (isFavourite || !this.pickedIds.has(id)),
    )
  }

  /** Videos included. */
  getUnpickedIds(): string[] {
    return this.photos.map(({ id }) => id).filter((id) => !this.pickedIds.has(id))
  }

  setPicked(photoId: string, isPicked: boolean): CullAlbum {
    const others = [...this.pickedIds].filter((id) => id !== photoId)
    const pickedIds = new Set(isPicked ? [...others, photoId] : others)
    return new CullAlbum(this.photos, pickedIds, this.lookedAtIds)
  }

  markLookedAt(photoIds: readonly string[]): CullAlbum {
    return new CullAlbum(this.photos, this.pickedIds, new Set([...this.lookedAtIds, ...photoIds]))
  }

  remove(photoIds: readonly string[]): CullAlbum {
    const removedIds = new Set(photoIds)
    return new CullAlbum(
      this.photos.filter(({ id }) => !removedIds.has(id)),
      new Set([...this.pickedIds].filter((id) => !removedIds.has(id))),
      this.lookedAtIds,
    )
  }
}

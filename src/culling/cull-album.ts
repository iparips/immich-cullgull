import type { Photo } from '../wire/models/photo'
import type { PhotoMark } from '../wire/models/photo-mark'

export class CullAlbum {
  constructor(
    readonly photos: readonly Photo[],
    readonly pickedIds: ReadonlySet<string>,
    readonly lookedAtIds: ReadonlySet<string>,
    readonly culledIds: ReadonlySet<string>,
  ) {}

  /** A favourite is picked before anyone has looked at it, so it is still offered beside the rest. */
  getPhotosToGroup(): Photo[] {
    return this.photos.filter(
      ({ id, isVideo, isFavourite }) =>
        !isVideo &&
        !this.lookedAtIds.has(id) &&
        !this.culledIds.has(id) &&
        (isFavourite || !this.pickedIds.has(id)),
    )
  }

  /** Videos included. */
  getUnpickedIds(): string[] {
    return this.photos.map(({ id }) => id).filter((id) => !this.pickedIds.has(id))
  }

  getMark(photoId: string): PhotoMark {
    if (this.pickedIds.has(photoId)) return 'picked'
    return this.culledIds.has(photoId) ? 'culled' : 'none'
  }

  /** The mark, or what replaces it when the photo has it already. A favourite goes back to picked. */
  getToggledMark(photoId: string, mark: 'picked' | 'culled'): PhotoMark {
    if (this.getMark(photoId) !== mark) return mark
    const isFavourite = this.photos.some((photo) => photo.id === photoId && photo.isFavourite)
    return mark === 'culled' && isFavourite ? 'picked' : 'none'
  }

  /** The unpicked photos or all of them, with shownId among them whatever its mark. */
  getListedPhotos(isUnpickedOnly: boolean, shownId: string | null): readonly Photo[] {
    if (!isUnpickedOnly) return this.photos
    return this.photos.filter(({ id }) => id === shownId || !this.pickedIds.has(id))
  }

  setMark(photoId: string, mark: PhotoMark): CullAlbum {
    const change = (ids: ReadonlySet<string>, isMarked: boolean) => {
      const others = [...ids].filter((id) => id !== photoId)
      return new Set(isMarked ? [...others, photoId] : others)
    }
    const pickedIds = change(this.pickedIds, mark === 'picked')
    const culledIds = change(this.culledIds, mark === 'culled')
    return new CullAlbum(this.photos, pickedIds, this.lookedAtIds, culledIds)
  }

  markLookedAt(photoIds: readonly string[]): CullAlbum {
    const lookedAtIds = new Set([...this.lookedAtIds, ...photoIds])
    return new CullAlbum(this.photos, this.pickedIds, lookedAtIds, this.culledIds)
  }

  remove(photoIds: readonly string[]): CullAlbum {
    const removedIds = new Set(photoIds)
    return new CullAlbum(
      this.photos.filter(({ id }) => !removedIds.has(id)),
      new Set([...this.pickedIds].filter((id) => !removedIds.has(id))),
      this.lookedAtIds,
      new Set([...this.culledIds].filter((id) => !removedIds.has(id))),
    )
  }
}

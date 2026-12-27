import type { Photo } from '../wire/models/photo'
import type { PhotoMark, ToggledMark } from '../wire/models/photo-mark'
import type { PhotoMarks } from './photo-marks'

export class CullAlbum {
  constructor(
    readonly photos: readonly Photo[],
    readonly marks: PhotoMarks,
    readonly lookedAtIds: ReadonlySet<string>,
  ) {}

  get pickedIds(): ReadonlySet<string> {
    return this.marks.pickedIds
  }

  get culledIds(): ReadonlySet<string> {
    return this.marks.culledIds
  }

  get archivedIds(): ReadonlySet<string> {
    return this.marks.archivedIds
  }

  /** A favourite is picked before anyone has looked at it, so it is still offered beside the rest. */
  getPhotosToGroup(): Photo[] {
    return this.photos.filter(
      ({ id, isVideo, isFavourite }) =>
        !isVideo &&
        !this.lookedAtIds.has(id) &&
        !this.culledIds.has(id) &&
        !this.archivedIds.has(id) &&
        (isFavourite || !this.pickedIds.has(id)),
    )
  }

  /** Videos included. Archived photos are left out, since they are kept as picks are. */
  getUnpickedIds(): string[] {
    return this.photos.map(({ id }) => id).filter((id) => !this.isKept(id))
  }

  /** True for a photo that deleting the unpicked leaves alone. */
  isKept(photoId: string): boolean {
    return this.pickedIds.has(photoId) || this.archivedIds.has(photoId)
  }

  getMark(photoId: string): PhotoMark {
    if (this.pickedIds.has(photoId)) return 'picked'
    if (this.archivedIds.has(photoId)) return 'archived'
    return this.culledIds.has(photoId) ? 'culled' : 'none'
  }

  /** The mark, or what replaces it when the photo has it already. A favourite goes back to picked. */
  getToggledMark(photoId: string, mark: ToggledMark): PhotoMark {
    if (this.getMark(photoId) !== mark) return mark
    const isFavourite = this.photos.some((photo) => photo.id === photoId && photo.isFavourite)
    return mark !== 'picked' && isFavourite ? 'picked' : 'none'
  }

  /** The unpicked photos or all of them, with shownId among them whatever its mark. */
  getListedPhotos(isUnpickedOnly: boolean, shownId: string | null): readonly Photo[] {
    if (!isUnpickedOnly) return this.photos
    return this.photos.filter(({ id }) => id === shownId || !this.isKept(id))
  }

  setMark(photoId: string, mark: PhotoMark): CullAlbum {
    return new CullAlbum(this.photos, this.marks.setMark(photoId, mark), this.lookedAtIds)
  }

  markLookedAt(photoIds: readonly string[]): CullAlbum {
    const lookedAtIds = new Set([...this.lookedAtIds, ...photoIds])
    return new CullAlbum(this.photos, this.marks, lookedAtIds)
  }

  remove(photoIds: readonly string[]): CullAlbum {
    const removedIds = new Set(photoIds)
    return new CullAlbum(
      this.photos.filter(({ id }) => !removedIds.has(id)),
      this.marks.remove(photoIds),
      this.lookedAtIds,
    )
  }
}

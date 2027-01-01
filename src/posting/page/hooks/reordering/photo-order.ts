import type { GroupPhotoView } from '../../../wire/models/posts-view'

/** The photos of a group, as the user has them so far. */
export class PhotoOrder {
  constructor(readonly assetIds: readonly string[]) {}

  static buildFrom(photos: readonly GroupPhotoView[]): PhotoOrder {
    return new PhotoOrder(photos.map(({ assetId }) => assetId))
  }

  /** The others close up around it. An index past either end means that end. */
  move(assetId: string, index: number): PhotoOrder {
    const others = this.assetIds.filter((id) => id !== assetId)
    return new PhotoOrder(others.toSpliced(Math.max(0, index), 0, assetId))
  }

  /** Photos it does not know, which a refresh found since, go last. */
  arrange(photos: readonly GroupPhotoView[]): readonly GroupPhotoView[] {
    const known = this.assetIds.flatMap((id) => photos.filter(({ assetId }) => assetId === id))
    return [...known, ...photos.filter(({ assetId }) => !this.assetIds.includes(assetId))]
  }

  isSameAs({ assetIds }: PhotoOrder): boolean {
    return this.assetIds.join() === assetIds.join()
  }
}

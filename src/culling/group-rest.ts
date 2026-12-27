import type { CullAlbum } from './cull-album'

/** What "delete the rest" would trash of the photos being compared. */
export class GroupRest {
  constructor(
    readonly photoIds: string[],
    readonly culledCount: number,
    readonly keeperIds: string[],
  ) {}

  static build(photoIds: readonly string[], album: CullAlbum): GroupRest {
    const { pickedIds, culledIds } = album
    const unpickedIds = photoIds.filter((id) => !album.isKept(id))
    return new GroupRest(
      unpickedIds,
      unpickedIds.filter((id) => culledIds.has(id)).length,
      photoIds.filter((id) => pickedIds.has(id)),
    )
  }

  canBeTrashed(): boolean {
    return this.keeperIds.length > 0 && this.photoIds.length > 0
  }
}

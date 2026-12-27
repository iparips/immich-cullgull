import type { CullAlbum } from './cull-album'
import type { PhotoGroup } from './photo-group'

/** What "delete the rest" would trash in one group. */
export class GroupRest {
  constructor(
    readonly photoIds: string[],
    readonly culledCount: number,
    readonly keeperIds: string[],
  ) {}

  static buildFromGroup(group: PhotoGroup, { pickedIds, culledIds }: CullAlbum): GroupRest {
    const unpickedIds = group.photoIds.filter((id) => !pickedIds.has(id))
    return new GroupRest(
      unpickedIds,
      unpickedIds.filter((id) => culledIds.has(id)).length,
      group.photoIds.filter((id) => pickedIds.has(id)),
    )
  }

  canBeTrashed(): boolean {
    return this.keeperIds.length > 0 && this.photoIds.length > 0
  }
}

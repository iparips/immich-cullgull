import type { PhotoGroup } from './photo-group'

/** What "delete the rest" would trash in one group. */
export class GroupRest {
  constructor(
    readonly photoIds: string[],
    readonly hiddenCount: number,
    readonly keeperIds: string[],
  ) {}

  static buildFromGroup(group: PhotoGroup, pickedIds: ReadonlySet<string>): GroupRest {
    const unpickedIds = group.photoIds.filter((id) => !pickedIds.has(id))
    return new GroupRest(
      unpickedIds,
      unpickedIds.filter((id) => group.hiddenIds.has(id)).length,
      group.photoIds.filter((id) => pickedIds.has(id)),
    )
  }

  canBeTrashed(): boolean {
    return this.keeperIds.length > 0 && this.photoIds.length > 0
  }
}

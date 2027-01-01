import type { FoundGroup } from './found-group'
import type { StrayTag } from './stray-tag'

export class AlbumGroups {
  constructor(
    readonly groups: readonly FoundGroup[],
    readonly strayTags: readonly StrayTag[],
  ) {}
}

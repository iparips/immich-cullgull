import type { Photo } from '../../../shared/wire/models/photo'
import type { FoundGroup } from './found-group'
import type { StrayTag } from './stray-tag'

export class AlbumGroups {
  constructor(
    readonly groups: readonly FoundGroup[],
    readonly strayTags: readonly StrayTag[],
    /** Every photo of the album, oldest first. No video. */
    readonly photos: readonly Photo[],
  ) {}
}

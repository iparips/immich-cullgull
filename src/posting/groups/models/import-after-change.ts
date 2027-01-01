import type { ImmichError } from '../../../shared/immich'
import type { TagChange } from '../../../shared/immich/models/tag-change'

export class ImportAfterChange {
  constructor(
    /** Empty when Immich failed, since nobody knows what changed. */
    readonly tagChange: TagChange,
    /** Null when Immich answered. */
    readonly failure: ImmichError | null,
    readonly isAlbumRead: boolean,
  ) {}
}

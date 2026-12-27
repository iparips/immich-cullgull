import type { MarksRequest } from '../wire/models/move-requests'
import type { CullAlbum } from './cull-album'

/** What finishing the photos being compared would move, going by their marks. */
export class GroupRest {
  constructor(
    /** Neither picked nor marked to archive. */
    readonly photoIds: string[],
    /** Those of photoIds that are culled. */
    readonly culledIds: string[],
    readonly keeperIds: string[],
    readonly toArchiveIds: string[],
  ) {}

  static build(photoIds: readonly string[], album: CullAlbum): GroupRest {
    const restIds = photoIds.filter((id) => !album.isKept(id))
    return new GroupRest(
      restIds,
      restIds.filter((id) => album.culledIds.has(id)),
      photoIds.filter((id) => album.pickedIds.has(id)),
      photoIds.filter((id) => album.toArchiveIds.has(id)),
    )
  }

  /** True when all but the picks and the photos marked to archive may be trashed. */
  canBeTrashed(): boolean {
    return this.keeperIds.length > 0 && this.photoIds.length > 0
  }

  hasMarks(): boolean {
    return [this.keeperIds, this.culledIds, this.toArchiveIds].some((ids) => ids.length > 0)
  }

  /** What finishing the photos asks for. Without a pick, only the culled are trashed. */
  buildMarksRequest(): MarksRequest {
    return {
      trashIds: this.keeperIds.length > 0 ? this.photoIds : this.culledIds,
      archiveIds: this.toArchiveIds,
      keeperIds: this.keeperIds,
    }
  }
}

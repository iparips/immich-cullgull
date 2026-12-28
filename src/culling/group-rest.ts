import type { MarksRequest } from '../wire/models/move-requests'
import type { CullAlbum } from './cull-album'

/** The photos given, sorted by what deleting the unpicked among them would do. */
export class GroupRest {
  constructor(
    /** Those not picked. */
    readonly photoIds: string[],
    /** Those of photoIds that are culled. */
    readonly culledIds: string[],
    readonly keeperIds: string[],
  ) {}

  static build(photoIds: readonly string[], album: CullAlbum): GroupRest {
    const restIds = photoIds.filter((id) => !album.pickedIds.has(id))
    return new GroupRest(
      restIds,
      restIds.filter((id) => album.culledIds.has(id)),
      photoIds.filter((id) => album.pickedIds.has(id)),
    )
  }

  /** Trashes all but the picks. */
  buildTrashRequest(): MarksRequest {
    const { photoIds, keeperIds } = this
    return { trashIds: photoIds, keeperIds, trashesUnpicked: true }
  }
}

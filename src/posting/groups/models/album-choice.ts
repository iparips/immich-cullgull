import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { StrayTag } from '../../immich/models/stray-tag'

export class AlbumChoice {
  constructor(
    readonly album: NamedAlbum,
    /** An ISO time. */
    readonly readAt: string,
    readonly strayTags: readonly StrayTag[],
  ) {}
}

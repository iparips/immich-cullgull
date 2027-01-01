import type { FoundAsset } from '../../../shared/immich'
import type { CameraDetails } from './camera-details'
import type { PostTag } from './post-tag'

/** A photo or video as Immich gives it. exifInfo is absent for a file Immich has not read. */
export interface AlbumAsset extends FoundAsset {
  exifInfo?: NonNullable<FoundAsset['exifInfo']> & CameraDetails
}

/** A tag, with everything in the album that has it or a tag under it. */
export class TaggedAssets {
  constructor(
    readonly tag: PostTag,
    readonly assets: readonly AlbumAsset[],
  ) {}
}

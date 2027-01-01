import type { CameraDetails } from './camera-details'

/** Never a video. An interface, since ESLint allows a constructor four parameters. */
export interface FoundPhoto {
  readonly assetId: string
  readonly fileName: string
  readonly isEdited: boolean
  /** Starts with "none" while Immich has no thumbhash. */
  readonly pictureVersion: string
  readonly camera: CameraDetails
  /** Full names of the tags that put it in another group too, or lie under this one's. */
  readonly otherTags: readonly string[]
}

import type { PhotoRefusal } from './album-add-outcome'

/** What Immich did with photos to take out of an album, or to put back in it. */
export interface AlbumChangeOutcome {
  albumId: string
  changedIds: string[]
  /** Were out already, or in already. */
  unchangedIds: string[]
  refusals: PhotoRefusal[]
  /** Why Immich refused the whole request. Null when it answered for each photo. */
  failure: string | null
}

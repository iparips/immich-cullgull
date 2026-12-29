export interface PhotoRefusal {
  /** Immich's own word, or null when it gives none. */
  reason: string | null
  count: number
}

export interface AlbumAddOutcome {
  albumId: string
  /** The photos added or already in it. Every one asked for when Immich does not say which. */
  inAlbumIds: string[]
  addedCount: number
  alreadyInCount: number
  refusals: PhotoRefusal[]
  /** Why the album could not be saved as the last one. Null when it was, or nothing was added. */
  rememberFailure: string | null
}

import type { AlbumSummary } from '../album-summary'

export interface AddableAlbum extends AlbumSummary {
  updatedAt: string
}

export interface AddableAlbums {
  albums: AddableAlbum[]
  /** The last album added to here. Null before the first add. It may not be among the albums. */
  lastAlbumId: string | null
}

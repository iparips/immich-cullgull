import type { AlbumSummary } from '../album-summary'

export interface AddableAlbum extends AlbumSummary {
  updatedAt: string
}

export interface AddableAlbums {
  albums: AddableAlbum[]
  /** Those last added to here, the latest first. Some may not be among the albums. */
  recentAlbumIds: string[]
}

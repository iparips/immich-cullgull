export interface AlbumSummary {
  id: string
  name: string
  photoCount: number
  createdAt: string
}

export type NamedAlbum = Pick<AlbumSummary, 'id' | 'name'>

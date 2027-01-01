import type { AlbumChoiceRepository } from '../album-choice-repository'
import type { AlbumPhotoRepository } from '../album-photo-repository'
import type { PostRepository } from '../post-repository'

export interface GroupStores {
  posts: PostRepository
  choices: AlbumChoiceRepository
  albumPhotos: AlbumPhotoRepository
}

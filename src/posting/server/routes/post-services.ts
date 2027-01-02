import type { AlbumReader, ImageReader } from '../../../shared/immich'
import type { Logger } from '../../../shared/server'
import type {
  AlbumPhotoRepository,
  GroupChanger,
  GroupRefresher,
  PostRepository,
} from '../../groups'
import type { PreparedPhotoReader, PreparedPhotoRepository } from '../../photos'
import type { PostsViewReader } from '../../posts-view'

/** What answering about the groups needs. */
export interface PostServices {
  albumReader: AlbumReader
  viewReader: PostsViewReader
  refresher: GroupRefresher
  posts: PostRepository
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  logger: Logger
  groupChanger: GroupChanger
  albumPhotos: AlbumPhotoRepository
  imageReader: ImageReader
}

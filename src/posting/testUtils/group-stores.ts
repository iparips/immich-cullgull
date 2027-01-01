import {
  AlbumChoiceRepository,
  AlbumPhotoRepository,
  type GroupStores,
  PostRepository,
} from '../groups'
import type { SqlDatabase } from '../store'

/** The real stores of groups, over that database. */
export function buildGroupStores(database: SqlDatabase): GroupStores {
  return {
    posts: new PostRepository(database),
    choices: new AlbumChoiceRepository(database),
    albumPhotos: new AlbumPhotoRepository(database),
  }
}

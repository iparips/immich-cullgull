import { vi } from 'vitest'
import type { AlbumReader } from '../../shared/immich'
import type { GroupRefresher, PostRepository } from '../groups'
import type { PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import type { PostsViewReader } from '../posts-view'
import type { PostServices } from '../server'

const buildReaders = () => ({
  albumReader: { listAlbums: vi.fn<AlbumReader['listAlbums']>() },
  viewReader: {
    read: vi.fn<PostsViewReader['read']>(),
    findPhoto: vi.fn<PostsViewReader['findPhoto']>(),
    listKeys: vi.fn<PostsViewReader['listKeys']>(),
  },
  preparedReader: { read: vi.fn<PreparedPhotoReader['read']>() },
})

/** Each service the routes call, as mocks. */
export function aFakePostServices() {
  const mocks = {
    ...buildReaders(),
    refresher: {
      choose: vi.fn<GroupRefresher['choose']>(),
      refresh: vi.fn<GroupRefresher['refresh']>(),
    },
    posts: {
      saveCaption: vi.fn<PostRepository['saveCaption']>(),
      saveAltText: vi.fn<PostRepository['saveAltText']>(),
      saveOrder: vi.fn<PostRepository['saveOrder']>(),
    },
    preparedRepository: { deleteAllBut: vi.fn<PreparedPhotoRepository['deleteAllBut']>() },
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
  }
  return { ...mocks, services: mocks as unknown as PostServices }
}

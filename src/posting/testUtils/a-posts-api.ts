import { vi } from 'vitest'
import { JsonClient } from '../../shared/page-client'
import { PostsApi } from '../page-api'
import type { ConnectionView } from '../wire/models/connection-view'
import type { PostsView } from '../wire/models/posts-view'
import { aGroupingAnswer, aPostsView } from './a-posts-view'

/** An API whose every method is a mock, reading the views given. */
export function aPostsApi(view: Partial<ConnectionView> = {}, postsView = aPostsView()) {
  const api = new PostsApi(new JsonClient(vi.fn()))
  return {
    api,
    readConnection: vi
      .spyOn(api, 'readConnection')
      .mockResolvedValue({ account: null, signInFailure: null, ...view }),
    startSignIn: vi.spyOn(api, 'startSignIn').mockResolvedValue(),
    ...mockPosts(api, postsView),
    ...mockGrouping(api, postsView),
    ...mockPublishing(api, postsView),
    ...mockSuggesting(api, postsView),
    ...mockQueue(api, postsView),
  }
}

/** Choosing an album and refreshing answer with the same view, until a test says otherwise. */
function mockPosts(api: PostsApi, postsView: PostsView) {
  return {
    listAlbums: vi.spyOn(api, 'listAlbums').mockResolvedValue([]),
    readPosts: vi.spyOn(api, 'readPosts').mockResolvedValue(postsView),
    chooseAlbum: vi.spyOn(api, 'chooseAlbum').mockResolvedValue(postsView),
    refresh: vi.spyOn(api, 'refresh').mockResolvedValue(postsView),
    saveCaption: vi.spyOn(api, 'saveCaption').mockResolvedValue(),
    saveAltText: vi.spyOn(api, 'saveAltText').mockResolvedValue(),
    saveOrder: vi.spyOn(api, 'saveOrder').mockResolvedValue(postsView),
    readPhotoFailure: vi.spyOn(api, 'readPhotoFailure').mockResolvedValue(null),
  }
}

function mockPublishing(api: PostsApi, postsView: PostsView) {
  return {
    publish: vi.spyOn(api, 'publish').mockResolvedValue(postsView),
    checkAgain: vi.spyOn(api, 'checkAgain').mockResolvedValue(postsView),
    readDeliveries: vi.spyOn(api, 'readDeliveries').mockResolvedValue([]),
  }
}

function mockSuggesting(api: PostsApi, postsView: PostsView) {
  return {
    // Unanswered, or the first view would come back over each change a test makes.
    openGroup: vi.spyOn(api, 'openGroup').mockReturnValue(new Promise(() => {})),
    suggest: vi.spyOn(api, 'suggest').mockResolvedValue(postsView),
    undoSuggestion: vi.spyOn(api, 'undoSuggestion').mockResolvedValue(postsView),
    saveSuggests: vi.spyOn(api, 'saveSuggests').mockResolvedValue(postsView),
    readSuggestions: vi.spyOn(api, 'readSuggestions').mockResolvedValue([]),
  }
}

function mockQueue(api: PostsApi, postsView: PostsView) {
  return {
    readQueue: vi.spyOn(api.queue, 'readQueue').mockResolvedValue(postsView.queue),
    approve: vi.spyOn(api.queue, 'approve').mockResolvedValue(postsView),
    takeOutOfQueue: vi.spyOn(api.queue, 'takeOutOfQueue').mockResolvedValue(postsView),
    saveQueueOrder: vi.spyOn(api.queue, 'saveQueueOrder').mockResolvedValue(postsView),
    pauseQueue: vi.spyOn(api.queue, 'pauseQueue').mockResolvedValue(postsView),
    resumeQueue: vi.spyOn(api.queue, 'resumeQueue').mockResolvedValue(postsView),
    dismissRemoval: vi.spyOn(api.queue, 'dismissRemoval').mockResolvedValue(postsView),
    savePostingTimes: vi.spyOn(api.queue, 'savePostingTimes').mockResolvedValue(postsView),
  }
}

function mockGrouping(api: PostsApi, postsView: PostsView) {
  const answer = aGroupingAnswer({ view: postsView })
  return {
    makeGroup: vi.spyOn(api, 'makeGroup').mockResolvedValue(answer),
    addPhotos: vi.spyOn(api, 'addPhotos').mockResolvedValue(answer),
    undoGrouping: vi.spyOn(api, 'undoGrouping').mockResolvedValue(answer),
    takeOut: vi.spyOn(api, 'takeOut').mockResolvedValue(answer),
  }
}

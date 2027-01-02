import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { PostsApi } from '../../page-api'
import type { PublishRequest } from '../../wire/models/publish-request'
import { usePublishingPoll } from './sending/use-publishing-poll'
import { type ReadPostsView, usePostsView } from './use-posts-view'
import { type TypedTextsState, useTypedTexts } from './use-typed-texts'

/** The view has what this tab typed laid over it. */
export interface Posts
  extends Omit<ReadPostsView, 'replaceView' | 'updateView'>, Omit<TypedTextsState, 'typed'> {
  chooseAlbum: (album: NamedAlbum) => void
  refresh: () => void
  /** Shows the order once saved, and throws when it was not. */
  saveOrder: (postId: number, assetIds: readonly string[]) => Promise<void>
  /** Shows the group once it is publishing, and throws when the server refuses. */
  publish: (postId: number, request: PublishRequest) => Promise<void>
  /** Shows what the look found, and throws when the server refuses. */
  checkAgain: (postId: number) => Promise<void>
}

export function usePosts(api: PostsApi): Posts {
  const { view, replaceView, showView, updateView, ...reading } = usePostsView(api)
  const { typed, ...typing } = useTypedTexts()
  usePublishingPoll(api, view, { showView, updateView })
  return {
    ...reading,
    ...typing,
    showView,
    view: view && typed.layOver(view),
    chooseAlbum: (album) => replaceView(api.chooseAlbum(album)),
    refresh: () => replaceView(api.refresh()),
    saveOrder: (postId, assetIds) => api.saveOrder(postId, assetIds).then(showView),
    publish: (postId, request) => api.publish(postId, request).then(showView),
    checkAgain: (postId) => api.checkAgain(postId).then(showView),
  }
}

import { useCallback } from 'react'
import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { PostsApi } from '../../page-api'
import type { PublishRequest } from '../../wire/models/publish-request'
import { useQueuePoll } from './queueing/use-queue-poll'
import { useProgressPoll } from './sending/use-progress-poll'
import { type GroupTexts, useGroupTexts } from './use-group-texts'
import { type ReadPostsView, usePostsView } from './use-posts-view'

/** The view has what this tab typed and has not saved laid over it. */
export interface Posts
  extends Omit<ReadPostsView, 'replaceView' | 'updateView'>, Omit<GroupTexts, 'typed'> {
  chooseAlbum: (album: NamedAlbum) => void
  refresh: () => void
  /** Shows the order once saved, and throws when it was not. */
  saveOrder: (postId: number, assetIds: readonly string[]) => Promise<void>
  /** Shows the group once it is publishing, and throws when the server refuses. */
  publish: (postId: number, request: PublishRequest) => Promise<void>
  /** Shows what the look found, and throws when the server refuses. */
  checkAgain: (postId: number) => Promise<void>
  /** Shows what the server did. Never throws. */
  openGroup: (postId: number) => void
  undoSuggestion: (postId: number) => Promise<void>
  saveSuggests: (isOn: boolean) => Promise<void>
}

export function usePosts(api: PostsApi): Posts {
  const { view, replaceView, showView, updateView, ...reading } = usePostsView(api)
  const { typed, ...texts } = useGroupTexts(api, { showView, updateView })
  useProgressPoll(api, view, { showView, updateView })
  useQueuePoll(api, view, showView)
  return {
    ...reading,
    ...texts,
    showView,
    view: view && typed.layOver(view),
    chooseAlbum: (album) => replaceView(api.chooseAlbum(album)),
    refresh: () => replaceView(api.refresh()),
    saveOrder: (postId, assetIds) => api.saveOrder(postId, assetIds).then(showView),
    publish: (postId, request) => api.publish(postId, request).then(showView),
    checkAgain: (postId) => api.checkAgain(postId).then(showView),
    openGroup: useOpenGroup(api, { showView }),
    undoSuggestion: (postId) => api.undoSuggestion(postId).then(showView),
    saveSuggests: (isOn) => api.saveSuggests(isOn).then(showView),
  }
}

/** Stays the same function, so that an effect can depend on it. */
function useOpenGroup(api: PostsApi, reading: Pick<Posts, 'showView'>): Posts['openGroup'] {
  const { showView } = reading
  return useCallback(
    (postId) => void api.openGroup(postId).then(showView, () => undefined),
    [api, showView],
  )
}

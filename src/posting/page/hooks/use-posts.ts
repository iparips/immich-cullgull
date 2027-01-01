import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { PostsApi } from '../../page-api'
import { type ReadPostsView, usePostsView } from './use-posts-view'
import { type TypedTextsState, useTypedTexts } from './use-typed-texts'

/** The view has what this tab typed laid over it. */
export interface Posts extends Omit<ReadPostsView, 'replaceView'>, Omit<TypedTextsState, 'typed'> {
  chooseAlbum: (album: NamedAlbum) => void
  refresh: () => void
}

export function usePosts(api: PostsApi): Posts {
  const { view, replaceView, ...reading } = usePostsView(api)
  const { typed, ...typing } = useTypedTexts()
  return {
    ...reading,
    ...typing,
    view: view && typed.layOver(view),
    chooseAlbum: (album) => replaceView(api.chooseAlbum(album)),
    refresh: () => replaceView(api.refresh()),
  }
}

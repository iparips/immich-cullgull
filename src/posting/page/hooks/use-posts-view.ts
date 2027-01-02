import { useCallback, useEffect, useState } from 'react'
import type { PostsApi } from '../../page-api'
import type { PostsView } from '../../wire/models/posts-view'

export interface ReadPostsView {
  /** As the server has it. Null until it answers. */
  view: PostsView | null
  failure: string | null
  /** While an album is being chosen or read again. */
  isReading: boolean
  /** Shows the view once it answers. Until then, and when it fails, the one before stays. */
  replaceView: (answer: Promise<PostsView>) => void
  showView: (view: PostsView) => void
  /** Changes the newest view. Does nothing before there is one. */
  updateView: (changeFn: (view: PostsView) => PostsView) => void
}

export function usePostsView(api: PostsApi): ReadPostsView {
  const [view, setView] = useState<PostsView | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [isReading, setIsReading] = useState(false)
  const showError = (error: Error) => setFailure(error.message)
  useEffect(() => void api.readPosts().then(setView, showError), [api])
  const updateView = useCallback(
    (changeFn: (view: PostsView) => PostsView) => setView((newest) => newest && changeFn(newest)),
    [],
  )
  const replaceView = (answer: Promise<PostsView>) => {
    setFailure(null)
    setIsReading(true)
    void answer.then(setView, showError).finally(() => setIsReading(false))
  }
  return { view, failure, isReading, replaceView, showView: setView, updateView }
}

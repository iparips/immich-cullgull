import { useEffect, useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'
import { GroupSuggestions } from '../suggesting/group-suggestions'
import type { ReadPostsView } from '../use-posts-view'
import { GroupDeliveries } from './group-deliveries'

/** By what a group is doing, the shortest first. */
const PAUSES_MS = [
  ['publishing', 1000],
  ['writing', 2000],
  ['unknown', 5000],
] as const

type Reading = Pick<ReadPostsView, 'showView' | 'updateView'>

/** Reads how far the groups are while one of the view is publishing, unknown or being written. */
export function useProgressPoll(api: PostsApi, view: PostsView | null, reading: Reading): void {
  const { showView, updateView } = reading
  const [failureCount, setFailureCount] = useState(0)
  useEffect(() => {
    const pauseMs = view && findPause(view)
    if (view === null || pauseMs === null) return
    return readAfter(
      pauseMs,
      () => readNext(api, view, { showView, updateView }),
      () => setFailureCount((count) => count + 1),
    )
    // Each answer changes the view, and each failure the count, which starts the next wait.
  }, [api, view, showView, updateView, failureCount])
}

/** Null when no group has to be followed. */
function findPause({ groups }: PostsView): number | null {
  const states = groups.flatMap(({ delivery, suggestion }) => [delivery?.state, suggestion?.state])
  return PAUSES_MS.find(([state]) => states.includes(state))?.[1] ?? null
}

/** Gives what stops it. An answer that comes after that is dropped. */
function readAfter(
  pauseMs: number,
  readFn: () => Promise<() => void>,
  onFailure: () => void,
): () => void {
  let isStopped = false
  const runUnlessStopped = (showFn: () => void) => {
    if (!isStopped) showFn()
  }
  const timer = setTimeout(
    () => void readFn().then(runUnlessStopped, () => runUnlessStopped(onFailure)),
    pauseMs,
  )
  return () => {
    isStopped = true
    clearTimeout(timer)
  }
}

/**
 * Gives what shows the answer. The whole view is read only when a group changed its state or
 * a text was written, since it can hold thousands of photos.
 */
async function readNext(api: PostsApi, view: PostsView, reading: Reading): Promise<() => void> {
  const [sent, written] = await Promise.all([api.readDeliveries(), api.readSuggestions()])
  const deliveries = new GroupDeliveries(sent)
  if (deliveries.hasStatesOf(view) && new GroupSuggestions(written).hasProgressOf(view)) {
    return () => reading.updateView((newest) => deliveries.layOver(newest))
  }
  const changed = await api.readPosts()
  return () => reading.showView(changed)
}

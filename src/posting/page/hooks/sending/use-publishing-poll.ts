import { useEffect, useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'
import type { ReadPostsView } from '../use-posts-view'
import { GroupDeliveries } from './group-deliveries'

const PAUSE_MS = { publishing: 1000, unknown: 5000 } as const

type Reading = Pick<ReadPostsView, 'showView' | 'updateView'>

/** Reads the deliveries while a group of the view is publishing or unknown. */
export function usePublishingPoll(api: PostsApi, view: PostsView | null, reading: Reading): void {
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
  const states = groups.map(({ delivery }) => delivery?.state)
  if (states.includes('publishing')) return PAUSE_MS.publishing
  return states.includes('unknown') ? PAUSE_MS.unknown : null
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
 * Gives what shows the answer. The whole view is read only when a group changed its state, since it
 * can hold thousands of photos.
 */
async function readNext(api: PostsApi, view: PostsView, reading: Reading): Promise<() => void> {
  const deliveries = new GroupDeliveries(await api.readDeliveries())
  if (deliveries.hasStatesOf(view)) {
    return () => reading.updateView((newest) => deliveries.layOver(newest))
  }
  const changed = await api.readPosts()
  return () => reading.showView(changed)
}

import { useEffect, useRef } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'

const PAUSE_MS = 15_000

/** Asks for the Queue every 15 seconds, and reads the whole view once it differs. */
export function useQueuePoll(
  api: PostsApi,
  view: PostsView | null,
  showFn: (view: PostsView) => void,
): void {
  const queue = view?.queue ?? null
  // In a ref, since a timer that starts anew at each view might never get to ask.
  const shownRef = useRef(queue)
  useEffect(() => {
    shownRef.current = queue
  }, [queue])
  useEffect(() => {
    const ask = async () => {
      const before = shownRef.current
      const changed = before && (await readIfChanged(api, before))
      // An answer that a newer view overtook is dropped.
      if (changed && shownRef.current === before) showFn(changed)
    }
    // The next round asks again after a failure.
    const timer = setInterval(() => void ask().catch(() => undefined), PAUSE_MS)
    return () => clearInterval(timer)
  }, [api, showFn])
}

/** Null when the Queue is as it was. */
async function readIfChanged(api: PostsApi, before: PostsView['queue']): Promise<PostsView | null> {
  const queue = await api.queue.readQueue()
  return JSON.stringify(queue) === JSON.stringify(before) ? null : api.readPosts()
}

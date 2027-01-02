import { useEffect, useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'
import type { QueueView } from '../../../wire/models/queue-view'
import type { Posts } from '../use-posts'

export interface QueueActions {
  isChanging: boolean
  /** What the server refused last on this page. */
  refusal: string | null
  takeOut: (postId: number) => void
  /** Done once the order is shown, or was refused. */
  arrange: (postIds: readonly number[]) => Promise<void>
  pause: () => void
  resume: () => void
  dismiss: (postId: number) => void
  saveTimes: (times: NonNullable<QueueView['times']>) => void
}

/** Shows the view that each change answers with. */
export function useQueue(api: PostsApi, posts: Posts): QueueActions {
  const { run, ...changing } = useChanging(posts)
  return {
    ...changing,
    takeOut: (postId) => void run(api.queue.takeOutOfQueue(postId)),
    arrange: (postIds) => run(api.queue.saveQueueOrder(postIds)),
    pause: () => void run(api.queue.pauseQueue()),
    resume: () => void run(api.queue.resumeQueue()),
    dismiss: (postId) => void run(api.queue.dismissRemoval(postId)),
    saveTimes: (times) => void run(api.queue.savePostingTimes(times)),
  }
}

function useChanging(posts: Posts) {
  const [runningCount, setRunningCount] = useState(0)
  const [refusal, setRefusal] = useState<string | null>(null)
  useEffect(() => {
    const forget = () => setRefusal(null)
    window.addEventListener('hashchange', forget)
    return () => window.removeEventListener('hashchange', forget)
  }, [])
  const run = (answer: Promise<PostsView>) => {
    setRefusal(null)
    setRunningCount((count) => count + 1)
    return answer
      .then(posts.showView, (error: Error) => setRefusal(error.message))
      .finally(() => setRunningCount((count) => count - 1))
  }
  return { isChanging: runningCount > 0, refusal, run }
}

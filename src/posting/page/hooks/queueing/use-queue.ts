import { useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'
import type { QueueView } from '../../../wire/models/queue-view'
import type { Posts } from '../use-posts'

export interface QueueActions {
  isChanging: boolean
  /** What the server refused last. */
  refusal: string | null
  saveTimes: (times: NonNullable<QueueView['times']>) => void
}

/** Shows the view that each change answers with. */
export function useQueue(api: PostsApi, posts: Posts): QueueActions {
  const { run, ...changing } = useChanging(posts)
  return { ...changing, saveTimes: (times) => run(api.savePostingTimes(times)) }
}

function useChanging(posts: Posts) {
  const [runningCount, setRunningCount] = useState(0)
  const [refusal, setRefusal] = useState<string | null>(null)
  const run = (answer: Promise<PostsView>) => {
    setRefusal(null)
    setRunningCount((count) => count + 1)
    void answer
      .then(posts.showView, (error: Error) => setRefusal(error.message))
      .finally(() => setRunningCount((count) => count - 1))
  }
  return { isChanging: runningCount > 0, refusal, run }
}

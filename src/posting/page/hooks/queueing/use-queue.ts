import { useEffect, useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { GroupView, PostsView } from '../../../wire/models/posts-view'
import type { PublishRequest } from '../../../wire/models/publish-request'
import type { QueueView } from '../../../wire/models/queue-view'
import { GroupContents } from '../../group-contents'
import { QueuePlaces } from '../../queue-places'
import type { ZonedTimes } from '../../zoned-times'
import type { Posts } from '../use-posts'
import { QueueText } from './queue-text'

export interface QueueActions {
  isChanging: boolean
  /** What the server refused last on this page. */
  refusal: string | null
  approve: (group: GroupView, request: PublishRequest) => void
  /** Null when there is nothing to take back, also once the group has left the Queue. */
  approval: LatestApproval | null
  takeOut: (postId: number) => void
  /** Done once the order is shown, or was refused. */
  arrange: (postIds: readonly number[]) => Promise<void>
  pause: () => void
  resume: () => void
  dismiss: (postId: number) => void
  saveTimes: (times: NonNullable<QueueView['times']>) => void
}

export interface LatestApproval {
  /** Why it could not be taken back, once that was refused. */
  text: string
  undo: () => void
  close: () => void
}

/** Shows the view that each change answers with. Opens the next group after an approval. */
export function useQueue(api: PostsApi, posts: Posts, times: ZonedTimes): QueueActions {
  const changes = useChanging(posts)
  const { run, isChanging, refusal } = changes
  return {
    isChanging,
    refusal,
    ...useApproving(api, changes, { view: posts.view, times }),
    takeOut: (postId) => void run(api.queue.takeOutOfQueue(postId)),
    arrange: (postIds) => run(api.queue.saveQueueOrder(postIds)),
    pause: () => void run(api.queue.pauseQueue()),
    resume: () => void run(api.queue.resumeQueue()),
    dismiss: (postId) => void run(api.queue.dismissRemoval(postId)),
    saveTimes: (saved) => void run(api.queue.savePostingTimes(saved)),
  }
}

type Changes = ReturnType<typeof useChanging>

interface ApprovalScope {
  /** Null until it is read. */
  view: PostsView | null
  times: ZonedTimes
}

function useApproving(api: PostsApi, changes: Changes, { view, times }: ApprovalScope) {
  const [latest, setLatest] = useState<{ postId: number; text: string } | null>(null)
  const close = () => setLatest(null)
  const undo = (postId: number) =>
    void changes
      .change(api.queue.takeOutOfQueue(postId))
      .then(close, ({ message }: Error) => setLatest({ postId, text: message }))
  const approve = (group: GroupView, request: PublishRequest) => {
    const { postId } = group
    const name = GroupContents.getTitle(group)
    void changes.run(api.queue.approve(postId, request), (answer) => {
      setLatest({ postId, text: QueueText.describeApproval(name, answer.queue, times) })
      openNext(answer, postId)
    })
  }
  const isQueued = latest !== null && Boolean(view?.queue.postIds.includes(latest.postId))
  const approval = isQueued ? { text: latest.text, undo: () => undo(latest.postId), close } : null
  return { approve, approval }
}

/** Only from that group's own page, which the user can have left meanwhile. */
function openNext(view: PostsView, postId: number): void {
  if (window.location.hash !== `#/groups/${postId}`) return
  const next = new QueuePlaces(view).findNextOpen(postId)
  window.location.hash = next ? `#/groups/${next.postId}` : '#/queue'
  window.scrollTo(0, 0)
}

/** change throws what the server refuses, and run keeps it as the refusal. */
function useChanging(posts: Posts) {
  const [runningCount, setRunningCount] = useState(0)
  const { refusal, setRefusal } = useRefusal()
  const change = async (answer: Promise<PostsView>) => {
    setRunningCount((count) => count + 1)
    const view = await answer.finally(() => setRunningCount((count) => count - 1))
    posts.showView(view)
    return view
  }
  const run = (answer: Promise<PostsView>, onShown?: (view: PostsView) => void) => {
    setRefusal(null)
    return change(answer).then(onShown, (error: Error) => setRefusal(error.message))
  }
  return { isChanging: runningCount > 0, refusal, change, run }
}

/** Forgotten once another page opens. */
function useRefusal() {
  const [refusal, setRefusal] = useState<string | null>(null)
  useEffect(() => {
    const forget = () => setRefusal(null)
    window.addEventListener('hashchange', forget)
    return () => window.removeEventListener('hashchange', forget)
  }, [])
  return { refusal, setRefusal }
}

import { useState } from 'react'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { ConnectionView } from '../../../wire/models/connection-view'
import type { GroupPhotoView, GroupView } from '../../../wire/models/posts-view'
import type { Posts } from '../use-posts'

export type PageAccount = NonNullable<ConnectionView['account']>

export interface Publishing {
  /** Whether the confirmation is open. */
  isConfirming: boolean
  /** Until the server answers a publish or a check. */
  isSending: boolean
  /** What the server refused last. */
  refusal: string | null
  /** The photos that go, in order. */
  sentPhotos: readonly GroupPhotoView[]
  askToConfirm: () => void
  cancel: () => void
  /** Sends to the account that the confirmation named. */
  confirm: (account: PageAccount) => void
  checkAgain: () => void
}

/** Sends what is on the screen, and nothing the user did not see. */
export function usePublishing(posts: Posts, group: GroupView, limits: ServerLimits): Publishing {
  const [isConfirming, setIsConfirming] = useState(false)
  const { run, ...sending } = useSending()
  const { postId, caption } = group
  const sentPhotos = new PostChecker(limits).listSentPhotos(group)
  const confirm = ({ username, server }: PageAccount) => {
    setIsConfirming(false)
    const photos = sentPhotos.map(describePhoto)
    run(posts.publish(postId, { username, server, caption, photos }))
  }
  return {
    ...sending,
    isConfirming,
    sentPhotos,
    askToConfirm: () => setIsConfirming(true),
    cancel: () => setIsConfirming(false),
    confirm,
    checkAgain: () => run(posts.checkAgain(postId)),
  }
}

function describePhoto({ assetId, altText, preparedKey }: GroupPhotoView) {
  return { assetId, altText, preparedKey }
}

function useSending() {
  const [isSending, setIsSending] = useState(false)
  const [refusal, setRefusal] = useState<string | null>(null)
  const run = (answer: Promise<void>) => {
    setRefusal(null)
    setIsSending(true)
    void answer
      .catch((error: Error) => setRefusal(error.message))
      .finally(() => setIsSending(false))
  }
  return { isSending, refusal, run }
}

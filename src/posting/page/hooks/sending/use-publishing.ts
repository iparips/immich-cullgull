import { useState } from 'react'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { ConnectionView } from '../../../wire/models/connection-view'
import type { GroupPhotoView, GroupView } from '../../../wire/models/posts-view'
import type { Posts } from '../use-posts'
import { useSending } from './use-sending'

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
  // Kept as it was, since a suggestion can come while the confirmation is open.
  const [asked, setAsked] = useState<GroupView | null>(null)
  const { run, ...sending } = useSending()
  const { postId, caption } = asked ?? group
  const sentPhotos = new PostChecker(limits).listSentPhotos(asked ?? group)
  const confirm = ({ username, server }: PageAccount) => {
    setAsked(null)
    const photos = sentPhotos.map(describePhoto)
    run(posts.publish(postId, { username, server, caption, photos }))
  }
  return {
    ...sending,
    isConfirming: asked !== null,
    sentPhotos,
    askToConfirm: () => setAsked(group),
    cancel: () => setAsked(null),
    confirm,
    checkAgain: () => run(posts.checkAgain(postId)),
  }
}

function describePhoto({ assetId, altText, preparedKey }: GroupPhotoView) {
  return { assetId, altText, preparedKey }
}

import { useState } from 'react'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { ConnectionView } from '../../../wire/models/connection-view'
import type { GroupPhotoView, GroupView } from '../../../wire/models/posts-view'
import type { PublishRequest } from '../../../wire/models/publish-request'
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
  /** What is on the screen, for that account. */
  buildRequest: (account: PageAccount) => PublishRequest
  askToConfirm: () => void
  cancel: () => void
  /** Sends to the account that the confirmation named. */
  confirm: (account: PageAccount) => void
  checkAgain: () => void
}

/** Sends what is on the screen, and nothing the user did not see. */
export function usePublishing(posts: Posts, group: GroupView, limits: ServerLimits): Publishing {
  const { run, ...sending } = useSending()
  const { shown, cancel, ...confirmation } = useConfirmation(group)
  const sentPhotos = new PostChecker(limits).listSentPhotos(shown)
  const buildRequest = (account: PageAccount) => describeRequest(account, shown.caption, sentPhotos)
  const confirm = (account: PageAccount) => {
    cancel()
    run(posts.publish(shown.postId, buildRequest(account)))
  }
  return {
    ...sending,
    ...confirmation,
    sentPhotos,
    buildRequest,
    cancel,
    confirm,
    checkAgain: () => run(posts.checkAgain(shown.postId)),
  }
}

/** The group is kept as it was, since a suggestion can come while the confirmation is open. */
function useConfirmation(group: GroupView) {
  const [asked, setAsked] = useState<GroupView | null>(null)
  return {
    shown: asked ?? group,
    isConfirming: asked !== null,
    askToConfirm: () => setAsked(group),
    cancel: () => setAsked(null),
  }
}

function describeRequest(
  { username, server }: PageAccount,
  caption: string,
  photos: readonly GroupPhotoView[],
): PublishRequest {
  return { username, server, caption, photos: photos.map(describePhoto) }
}

function describePhoto({ assetId, altText, preparedKey }: GroupPhotoView) {
  return { assetId, altText, preparedKey }
}

import type { ServerLimits } from '../../pixelfed/models/server-limits'
import { PostChecker, PostProblems } from '../../rules'
import type { TextKey } from '../../suggestions/models/suggestion'
import type { GroupView } from '../../wire/models/posts-view'
import { QueueText } from '../hooks/queueing/queue-text'
import type { QueuePlaces } from '../queue-places'
import { DeliveryLine } from '../views/sending/delivery-line'
import { GroupReason } from './group-reason'

const REVIEW = 'Review the suggested text'

export class GroupReasonFinder {
  private readonly checker: PostChecker

  constructor(
    limits: ServerLimits,
    private readonly places: QueuePlaces,
  ) {
    this.checker = new PostChecker(limits)
  }

  /** The first thing that needs the user. Null when nothing does. */
  find(group: GroupView): GroupReason | null {
    const { delivery, suggestion } = group
    if (delivery?.state === 'publishing') return null
    const text =
      this.describeDelivery(group) ?? this.describeRemoval(group) ?? this.describeText(group)
    if (text !== null) return new GroupReason(text, false)
    const isToReview = suggestion?.isToReview && suggestion.state !== 'writing'
    return isToReview ? new GroupReason(REVIEW, true) : null
  }

  private describeDelivery(group: GroupView): string | null {
    const { delivery } = group
    if (delivery === null || this.isLeftToQueue(group)) return null
    const { state, reason } = delivery
    return state === 'failed'
      ? DeliveryLine.describeFailure(reason)
      : DeliveryLine.describeShortly(delivery)
  }

  /** The Queue sends it again, or looks for it, so nobody is needed yet. */
  private isLeftToQueue(group: GroupView): boolean {
    const isUnknown = group.delivery?.state === 'unknown'
    return this.places.isRetried(group) || (isUnknown && this.places.isQueued(group.postId))
  }

  private describeRemoval({ postId }: GroupView): string | null {
    const removal = this.places.findRemoval(postId)
    return removal && QueueText.describeLeaving(removal.reason)
  }

  private describeText(group: GroupView): string | null {
    const { suggestion } = group
    const problems = this.checker.findProblems(group)
    if (suggestion?.state === 'writing') {
      return problems.find((problem) => problem !== PostProblems.noCaption) ?? null
    }
    const isMissing = suggestion?.awaitedKeys.some((key) => GroupReasonFinder.isEmpty(group, key))
    return (isMissing ? suggestion?.failure : null) ?? problems[0] ?? null
  }

  private static isEmpty({ caption, photos }: GroupView, key: TextKey): boolean {
    const text = key === null ? caption : photos.find(({ assetId }) => assetId === key)?.altText
    return text?.trim() === ''
  }
}

import type { ServerLimits } from '../../pixelfed/models/server-limits'
import { PostChecker, PostProblems } from '../../rules'
import type { TextKey } from '../../suggestions/models/suggestion'
import type { GroupView } from '../../wire/models/posts-view'
import { DeliveryLine } from '../views/sending/delivery-line'
import { GroupReason } from './group-reason'

const REVIEW = 'Review the suggested text'

export class GroupReasonFinder {
  private readonly checker: PostChecker

  constructor(limits: ServerLimits) {
    this.checker = new PostChecker(limits)
  }

  /** The first thing that needs the user. Null when nothing does. */
  find(group: GroupView): GroupReason | null {
    const { delivery, suggestion } = group
    if (delivery?.state === 'publishing') return null
    const text = GroupReasonFinder.describeDelivery(group) ?? this.describeText(group)
    if (text !== null) return new GroupReason(text, false)
    const isToReview = suggestion?.isToReview && suggestion.state !== 'writing'
    return isToReview ? new GroupReason(REVIEW, true) : null
  }

  private static describeDelivery({ delivery }: GroupView): string | null {
    if (delivery === null) return null
    const { state, reason } = delivery
    return state === 'failed'
      ? DeliveryLine.describeFailure(reason)
      : DeliveryLine.describeShortly(delivery)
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

import type { GroupView } from '../wire/models/posts-view'
import { Quantity } from './quantity'

/** Which of the groups to review a group is, in the order of the Groups page. */
export class ReviewPlace {
  /** Such as 1 of 3 groups to review. Null when this one is not to review. */
  static describe(groups: readonly GroupView[], postId: number): string | null {
    const toReview = groups.filter(({ suggestion }) => suggestion?.isToReview)
    const index = toReview.findIndex((group) => group.postId === postId)
    if (index === -1) return null
    return `${Quantity.writeNumber(index + 1)} of ${Quantity.write(toReview.length, 'group')} to review`
  }
}

import { describe, expect, it } from 'vitest'
import { aGroupView } from '../../testUtils/a-posts-view'
import { aSuggestionView } from '../../testUtils/a-suggestion'
import { ReviewPlace } from '../review-place'

describe('ReviewPlace.describe', () => {
  const aGroup = (postId: number, isToReview: boolean) =>
    aGroupView({ postId, suggestion: aSuggestionView({ isToReview }) })

  it('counts the groups to review alone, in their order', () => {
    const groups = [aGroup(1, true), aGroup(2, false), aGroup(3, true), aGroup(4, true)]

    expect(ReviewPlace.describe(groups, 3)).toBe('2 of 3 groups to review')
  })

  it('writes one group in the singular', () => {
    expect(ReviewPlace.describe([aGroup(1, true)], 1)).toBe('1 of 1 group to review')
  })

  it('gives null for a group that is not to review', () => {
    expect(ReviewPlace.describe([aGroup(1, true), aGroup(2, false)], 2)).toBeNull()
  })
})

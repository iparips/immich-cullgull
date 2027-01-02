import { describe, expect, it } from 'vitest'
import { GroupingNoticeText } from '../grouping-notice-text'

describe('GroupingNoticeText', () => {
  it('names the group and the number in describeMade', () => {
    expect(GroupingNoticeText.describeMade('Trams', 5, false)).toBe('Trams: 5 photos grouped.')
  })

  it('adds that the earlier text is back in describeMade, when there is some', () => {
    expect(GroupingNoticeText.describeMade('Trams', 1, true)).toBe(
      'Trams: 1 photo grouped. Its earlier text is back.',
    )
  })

  it('has a line for each other change', () => {
    expect([
      GroupingNoticeText.describeAdded('Trams', 5),
      GroupingNoticeText.describeTakenOut('Trams', 1),
      GroupingNoticeText.describeUndone('Trams', 5),
    ]).toEqual([
      '5 photos added to Trams.',
      '1 photo taken out of Trams.',
      '5 photos taken off Trams again.',
    ])
  })
})

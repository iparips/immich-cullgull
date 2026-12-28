import { describe, expect, it } from 'vitest'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksReport } from '../picks-report'

describe('PicksReport', () => {
  describe('describe', () => {
    const listed = {
      picks: [aPick({ photoIds: ['a', 'b'] })],
      quotes: [aQuote({ photoIds: ['c'] })],
    }

    it('says nothing when every screenshot is in the list and repeats were merged', () => {
      expect(PicksReport.describe(someWeeklyPicks(listed), 0)).toEqual([])
    })

    it.each([
      [
        'that nothing was found in any, with no count',
        { nothingFoundIds: ['x', 'y'] },
        0,
        'Nothing found in any of the screenshots.',
      ],
      [
        'how many had nothing found',
        { ...listed, nothingFoundIds: ['x', 'y'] },
        0,
        'Nothing found in 2 of 5 screenshots. These stay in the grid.',
      ],
      [
        'how many answers could not be used',
        { ...listed, unusableIds: ['x'] },
        0,
        'The answer for 1 of 4 screenshots could not be used. These stay in the grid, to send again.',
      ],
      [
        'how many are kept',
        listed,
        2,
        'Picked or marked to archive: 2 of 3 screenshots. These stay in the grid.',
      ],
      [
        'that a thing may be listed twice when repeats were not merged',
        { ...listed, isMerged: false },
        0,
        'Repeats could not be checked, so one thing may be listed twice.',
      ],
    ])('says %s', (_, fields, keptCount, expected) => {
      expect(PicksReport.describe(someWeeklyPicks(fields), keptCount)).toEqual([expected])
    })
  })
})

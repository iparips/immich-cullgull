import { describe, expect, it } from 'vitest'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksReport } from '../picks-report'

const NONE = { keptCount: 0, excludedCount: 0 }

describe('PicksReport', () => {
  describe('describe', () => {
    const listed = {
      picks: [aPick({ photoIds: ['a', 'b'] })],
      quotes: [aQuote({ photoIds: ['c'] })],
    }

    it('says nothing when every screenshot is in the list and repeats were merged', () => {
      expect(PicksReport.describe(someWeeklyPicks(listed), NONE)).toEqual([])
    })

    it.each([
      [
        'that nothing was found in any, with no count',
        { nothingFoundIds: ['x', 'y'] },
        {},
        'Nothing found in any of the screenshots.',
      ],
      [
        'how many had nothing found',
        { ...listed, nothingFoundIds: ['x', 'y'] },
        {},
        'Nothing found in 2 of 5 screenshots.',
      ],
      [
        'how many answers could not be used',
        { ...listed, unusableIds: ['x'] },
        {},
        'The answer for 1 of 4 screenshots could not be used. Exclude any you want to send again.',
      ],
      [
        'how many are kept',
        listed,
        { keptCount: 2 },
        'Picked or marked to archive: 2 of 3 screenshots. These stay in the grid.',
      ],
      [
        'how many the user excluded',
        listed,
        { excludedCount: 1 },
        'Excluded: 1. These stay in the grid.',
      ],
      [
        'only that when every screenshot is excluded',
        {},
        { excludedCount: 3 },
        'Excluded: 3. These stay in the grid.',
      ],
      [
        'that a thing may be listed twice when repeats were not merged',
        { ...listed, isMerged: false },
        {},
        'Repeats could not be checked, so one thing may be listed twice.',
      ],
    ])('says %s', (_, fields, counts, expected) => {
      expect(PicksReport.describe(someWeeklyPicks(fields), { ...NONE, ...counts })).toEqual([
        expected,
      ])
    })
  })
})

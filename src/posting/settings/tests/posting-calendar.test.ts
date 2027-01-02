import { describe, expect, it } from 'vitest'
import { PostingTimes } from '../models/posting-times'
import { PostingCalendar } from '../posting-calendar'

const findNext = (times: PostingTimes, after: string) => {
  const next = new PostingCalendar(times).findNext(Date.parse(after))
  return next === null ? null : new Date(next).toISOString()
}

describe('PostingCalendar', () => {
  it.each([null, new PostingTimes([], '18:00', 'Europe/Paris')])(
    'finds and lists nothing when no times are saved, or no day is chosen: %j',
    (times) => {
      const calendar = new PostingCalendar(times)

      expect(calendar.findNext(0)).toBeNull()
      expect(calendar.listNext(0, 3)).toEqual([])
    },
  )

  describe('findNext', () => {
    /** 4 January 2027 is a Monday. */
    const mondays = new PostingTimes([1], '18:00', 'Europe/Paris')

    it('gives the same day before the time has come', () => {
      expect(findNext(mondays, '2027-01-04T16:59:59.000Z')).toBe('2027-01-04T17:00:00.000Z')
    })

    it('gives the next week at the time itself', () => {
      expect(findNext(mondays, '2027-01-04T17:00:00.000Z')).toBe('2027-01-11T17:00:00.000Z')
    })

    it('keeps the clock time across the change to summer time', () => {
      expect(findNext(mondays, '2027-03-22T17:00:00.000Z')).toBe('2027-03-29T16:00:00.000Z')
    })

    it('gives the day after once the first of a time that comes twice is over', () => {
      const daily = new PostingTimes([0, 1, 2, 3, 4, 5, 6], '02:30', 'Europe/Paris')

      expect(findNext(daily, '2027-10-31T00:30:00.000Z')).toBe('2027-11-01T01:30:00.000Z')
    })

    it("goes by the zone's day when it is still the day before in UTC", () => {
      const tuesdays = new PostingTimes([2], '08:00', 'Australia/Sydney')

      expect(findNext(tuesdays, '2027-01-04T15:00:00.000Z')).toBe('2027-01-04T21:00:00.000Z')
    })
  })

  describe('listNext', () => {
    it('gives the days in turn', () => {
      const times = new PostingTimes([1, 5], '18:00', 'Europe/Paris')

      const moments = new PostingCalendar(times).listNext(Date.parse('2027-01-02T10:00:00Z'), 3)

      expect(moments.map((ms) => new Date(ms).toISOString())).toEqual([
        '2027-01-04T17:00:00.000Z',
        '2027-01-08T17:00:00.000Z',
        '2027-01-11T17:00:00.000Z',
      ])
    })
  })
})

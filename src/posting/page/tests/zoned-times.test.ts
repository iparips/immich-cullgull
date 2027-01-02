import { describe, expect, it } from 'vitest'
import { aPostsView, aQueueView } from '../../testUtils/a-posts-view'
import { ZonedTimes } from '../zoned-times'

describe('ZonedTimes', () => {
  describe('writeMoment', () => {
    it.each([
      [
        'Europe/Paris',
        '2027-01-01T17:00:00.000Z',
        'Fri 1 January 2027, 18:00 Europe/Paris (UTC+1)',
      ],
      ['Europe/Paris', '2027-07-01T16:00:00.000Z', 'Thu 1 July 2027, 18:00 Europe/Paris (UTC+2)'],
      [
        'Europe/London',
        '2027-01-01T00:05:00.000Z',
        'Fri 1 January 2027, 00:05 Europe/London (UTC+0)',
      ],
    ])('writes the time in %s of %s', (timeZone, isoTime, expected) => {
      expect(new ZonedTimes(timeZone).writeMoment(isoTime)).toBe(expected)
    })
  })

  describe('writeDay', () => {
    it("writes the zone's own day when it is already the next one there", () => {
      const day = new ZonedTimes('Asia/Tokyo').writeDay('2027-08-02T22:00:00.000Z')

      expect(day).toBe('3 August 2027 Asia/Tokyo')
    })
  })

  describe('withZoneOf', () => {
    const berlin = new ZonedTimes('Europe/Berlin')

    it('has the zone that is saved', () => {
      const times = { weekdays: [], clockTime: '18:00', timeZone: 'Asia/Tokyo' }

      const zoned = berlin.withZoneOf(aPostsView({ queue: aQueueView({ times }) }))

      expect(zoned.timeZone).toBe('Asia/Tokyo')
    })

    it.each([null, aPostsView()])('keeps its own zone when none is saved: %#', (view) => {
      expect(berlin.withZoneOf(view).timeZone).toBe('Europe/Berlin')
    })
  })

  describe('buildForBrowser', () => {
    it("names the browser's zone", () => {
      const { timeZone } = Intl.DateTimeFormat().resolvedOptions()

      const day = ZonedTimes.buildForBrowser().writeDay('2027-08-02T12:00:00.000Z')

      expect(day.endsWith(` ${timeZone}`)).toBe(true)
    })
  })
})

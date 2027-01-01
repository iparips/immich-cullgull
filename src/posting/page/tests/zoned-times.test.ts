import { describe, expect, it } from 'vitest'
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

  describe('buildForBrowser', () => {
    it("names the browser's zone", () => {
      const { timeZone } = Intl.DateTimeFormat().resolvedOptions()

      const day = ZonedTimes.buildForBrowser().writeDay('2027-08-02T12:00:00.000Z')

      expect(day.endsWith(` ${timeZone}`)).toBe(true)
    })
  })
})

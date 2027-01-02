import { describe, expect, it } from 'vitest'
import { ZoneClock } from '../zone-clock'

const toIso = (ms: number) => new Date(ms).toISOString()

describe('ZoneClock', () => {
  const paris = new ZoneClock('Europe/Paris')

  describe('readWallMs', () => {
    it.each([
      ['winter', '2027-01-02T17:00:00.000Z', '2027-01-02T18:00:00.000Z'],
      ['summer', '2027-07-02T17:00:00.000Z', '2027-07-02T19:00:00.000Z'],
    ])('gives what Paris shows in %s', (_, moment, shown) => {
      expect(toIso(paris.readWallMs(Date.parse(moment)))).toBe(shown)
    })
  })

  describe('findMoment', () => {
    const findMoment = (clock: ZoneClock, wall: string) =>
      toIso(clock.findMoment(Date.parse(`${wall}:00.000Z`)))

    it('gives the moment that shows an ordinary time', () => {
      expect(findMoment(paris, '2027-01-02T18:00')).toBe('2027-01-02T17:00:00.000Z')
    })

    it('gives the moment of the jump for a time that is skipped', () => {
      expect(findMoment(paris, '2027-03-28T02:30')).toBe('2027-03-28T01:00:00.000Z')
    })

    it('gives the moment of the jump when it is half an hour', () => {
      const lordHowe = new ZoneClock('Australia/Lord_Howe')

      expect(findMoment(lordHowe, '2027-10-03T02:15')).toBe('2027-10-02T15:30:00.000Z')
    })

    it('gives the first of a time that comes twice', () => {
      expect(findMoment(paris, '2027-10-31T02:30')).toBe('2027-10-31T00:30:00.000Z')
    })
  })
})

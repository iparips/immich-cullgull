import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import type { Photo } from '../../wire/models/photo'
import { TimeGrouper } from '../time-grouper'

const at = (id: string, seconds: number) =>
  aPhoto({ id, takenAt: new Date(Date.UTC(2026, 4, 1) + seconds * 1000).toISOString() })
const timeGroup = (...photoIds: string[]) => ({ photoIds, isMadeByHand: false })
/** Leaves out the IDs, which are random. */
const group = (photos: Photo[], gapSeconds: number) =>
  TimeGrouper.group(photos, gapSeconds).map(({ photoIds, isMadeByHand }) => ({
    photoIds,
    isMadeByHand,
  }))

describe('TimeGrouper', () => {
  describe('group', () => {
    it('puts photos exactly the gap apart in one group', () => {
      expect(group([at('a', 0), at('b', 10)], 10)).toEqual([timeGroup('a', 'b')])
    })

    it('separates photos just over the gap apart', () => {
      const photos = [at('a', 0), at('b', 1), at('c', 11.001), at('d', 12)]

      expect(group(photos, 10)).toEqual([timeGroup('a', 'b'), timeGroup('c', 'd')])
    })

    it('keeps a run whose ends are further apart than the gap as one group', () => {
      const photos = [at('a', 0), at('b', 8), at('c', 16)]

      expect(group(photos, 10)).toEqual([timeGroup('a', 'b', 'c')])
    })

    it('leaves out a photo with no neighbour inside the gap', () => {
      const photos = [at('a', 0), at('b', 1), at('alone', 60)]

      expect(group(photos, 10)).toEqual([timeGroup('a', 'b')])
    })

    it('groups by time when photos are given out of order', () => {
      const photos = [at('c', 61), at('a', 0), at('b', 60), at('z', 1)]

      expect(group(photos, 10)).toEqual([timeGroup('a', 'z'), timeGroup('b', 'c')])
    })
  })
})

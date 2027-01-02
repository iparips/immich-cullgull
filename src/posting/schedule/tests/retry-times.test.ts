import { describe, expect, it } from 'vitest'
import { RetryTimes } from '../retry-times'

const MINUTE_MS = 60_000

describe('RetryTimes', () => {
  describe('findNext', () => {
    it.each([
      [0, 5],
      [5, 30],
      [50, 120],
    ])('%i minutes after the first try, gives the one after %i', (passed, next) => {
      expect(RetryTimes.findNext(1000, 1000 + passed * MINUTE_MS)).toBe(1000 + next * MINUTE_MS)
    })

    it('gives null 2 hours after the first try', () => {
      expect(RetryTimes.findNext(1000, 1000 + 120 * MINUTE_MS)).toBeNull()
    })
  })
})

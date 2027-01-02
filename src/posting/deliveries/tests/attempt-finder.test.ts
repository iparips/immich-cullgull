import { describe, expect, it } from 'vitest'
import { aDelivery, anAttempt, anUpload } from '../../testUtils/a-delivery'
import { AttemptFinder } from '../attempt-finder'

describe('AttemptFinder', () => {
  const first = anAttempt({ id: 1, uploads: [anUpload({ mediaId: '5' })] })
  const second = anAttempt({ id: 2, uploads: [anUpload({ mediaId: '6' })] })
  const delivery = aDelivery({ attempts: [first, second] })

  describe('findByMedia', () => {
    it('gives the attempt that uploaded one of them', () => {
      expect(AttemptFinder.findByMedia(delivery, ['4', '5'])).toBe(first)
    })

    it('returns null when no attempt uploaded any', () => {
      expect(AttemptFinder.findByMedia(delivery, ['4'])).toBeNull()
    })

    it('passes over an attempt on another server than the last, where the same ID is another photo', () => {
      const account = { server: 'https://other.example', id: '1', username: 'ada' }
      const moved = aDelivery({ attempts: [first, { ...second, account }] })

      expect(AttemptFinder.findByMedia(moved, ['5'])).toBeNull()
    })
  })

  describe('getLast', () => {
    it('gives the newest attempt', () => {
      expect(AttemptFinder.getLast(delivery)).toBe(second)
    })
  })
})

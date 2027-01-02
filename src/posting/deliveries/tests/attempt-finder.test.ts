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
  })

  describe('getLast', () => {
    it('gives the newest attempt', () => {
      expect(AttemptFinder.getLast(delivery)).toBe(second)
    })
  })
})

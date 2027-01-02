// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aNewUpload } from '../../testUtils/a-delivery'
import type { DeliveryRepository } from '../delivery-repository'
import { aRemotePost, beginPost, openDeliveries } from './open-deliveries'

describe('DeliveryRepository', () => {
  const doubt = { reason: 'Could not check.', checkAfter: '2027-01-02T10:10:00.000Z' }
  let deliveries: DeliveryRepository
  let attemptId: number

  beforeEach(() => {
    deliveries = openDeliveries()
    attemptId = beginPost(deliveries)
  })

  /** Fails the attempt, and begins another. */
  function beginAgain(): number {
    deliveries.markFailed(1, attemptId, 'No')
    return beginPost(deliveries)
  }

  describe('saveUpload', () => {
    it('keeps it on its attempt, with the time', () => {
      const upload = aNewUpload({ isEdited: true })

      deliveries.saveUpload(attemptId, upload)

      expect(deliveries.findDelivery(1)?.attempts[0].uploads).toEqual([
        {
          position: 1,
          assetId: 'photo-1',
          isEdited: true,
          altText: 'A tram',
          mediaId: 'media-1',
          uploadedAt: '2027-01-02T10:00:01.000Z',
        },
      ])
    })
  })

  describe('markCreateSent', () => {
    it('keeps the time on the attempt', () => {
      deliveries.markCreateSent(1, attemptId)

      const createSentAt = deliveries.findDelivery(1)?.attempts[0].createSentAt
      expect(createSentAt).toBe('2027-01-02T10:00:01.000Z')
    })

    it('throws when the post has a later attempt', () => {
      beginAgain()

      expect(() => deliveries.markCreateSent(1, attemptId)).toThrow('This attempt is over.')
    })

    it('throws when the post is no longer publishing', () => {
      deliveries.markUnknown(1, attemptId, doubt)

      expect(() => deliveries.markCreateSent(1, attemptId)).toThrow('This attempt is over.')
    })
  })

  describe('markPublished', () => {
    it("keeps the link, the server's time and the attempt that uploaded its media", () => {
      deliveries.saveUpload(attemptId, aNewUpload({ mediaId: '5' }))
      const secondId = beginAgain()

      deliveries.markPublished(1, secondId, aRemotePost({ mediaIds: ['5'] }))

      expect(deliveries.findDelivery(1)).toMatchObject({
        state: 'published',
        published: {
          link: 'https://pixelfed.example/p/ada/77',
          at: '2027-01-02T09:59:00.000Z',
          attemptId,
        },
      })
    })

    it('keeps the time of saving when the server gave none', () => {
      deliveries.markPublished(1, attemptId, { ...aRemotePost(), createdAt: null })

      expect(deliveries.findDelivery(1)?.published?.at).toBe('2027-01-02T10:00:01.000Z')
    })

    it.each([[['9']], [null]])(
      'is of the attempt given when no attempt uploaded its media: %j',
      (mediaIds) => {
        const secondId = beginAgain()

        deliveries.markPublished(1, secondId, { ...aRemotePost(), mediaIds })

        expect(deliveries.findDelivery(1)?.published?.attemptId).toBe(secondId)
      },
    )

    it('clears the doubt when the post was unknown', () => {
      deliveries.markUnknown(1, attemptId, doubt)

      deliveries.markPublished(1, attemptId, aRemotePost())

      expect(deliveries.findDelivery(1)).toMatchObject({ state: 'published', doubt: null })
    })
  })

  describe('markFailed', () => {
    it('keeps the failure, and clears the doubt when the post was unknown', () => {
      deliveries.markUnknown(1, attemptId, doubt)

      deliveries.markFailed(1, attemptId, 'No')

      expect(deliveries.findDelivery(1)).toMatchObject({
        state: 'failed',
        failure: 'No',
        doubt: null,
      })
    })
  })

  describe('the fault of a failure', () => {
    const findFault = () => deliveries.findDelivery(1)?.fault

    beforeEach(() => {
      deliveries.markFailed(1, attemptId, 'No', 'server')
    })

    it('is kept with the failure', () => {
      expect(findFault()).toBe('server')
    })

    it('is cleared when the post is begun again', () => {
      beginPost(deliveries)

      expect(findFault()).toBeNull()
    })
  })

  describe('markUnknown', () => {
    it('keeps the doubt', () => {
      deliveries.markUnknown(1, attemptId, doubt)

      expect(deliveries.findDelivery(1)).toMatchObject({ state: 'unknown', doubt })
    })
  })

  describe('once the post is published', () => {
    it('stays published when marked failed or unknown', () => {
      deliveries.markPublished(1, attemptId, aRemotePost())
      const published = deliveries.findDelivery(1)

      deliveries.markFailed(1, attemptId, 'No')
      deliveries.markUnknown(1, attemptId, doubt)

      expect(deliveries.findDelivery(1)).toEqual(published)
    })
  })

  describe('once the post has a later attempt', () => {
    it('changes nothing when the earlier one is marked', () => {
      beginAgain()
      const publishing = deliveries.findDelivery(1)

      deliveries.markPublished(1, attemptId, aRemotePost())
      deliveries.markFailed(1, attemptId, 'No')
      deliveries.markUnknown(1, attemptId, doubt)

      expect(deliveries.findDelivery(1)).toEqual(publishing)
    })
  })
})

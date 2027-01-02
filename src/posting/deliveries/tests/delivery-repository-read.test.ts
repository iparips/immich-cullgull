// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aNewUpload } from '../../testUtils/a-delivery'
import type { DeliveryRepository } from '../delivery-repository'
import { aRemotePost, beginOneInEachState, beginPost, openDeliveries } from './open-deliveries'

describe('DeliveryRepository', () => {
  let deliveries: DeliveryRepository

  beforeEach(() => {
    deliveries = openDeliveries()
  })

  describe('when the post was never sent', () => {
    it('finds no delivery, and is not locked', () => {
      expect(deliveries.findDelivery(1)).toBeNull()
      expect(deliveries.isLocked(1)).toBe(false)
    })
  })

  describe('listDeliveries', () => {
    it('gives each with its attempts oldest first, and their uploads by position', () => {
      const firstId = beginPost(deliveries, 2)
      deliveries.saveUpload(firstId, aNewUpload({ position: 2, mediaId: '6' }))
      deliveries.saveUpload(firstId, aNewUpload({ position: 1, mediaId: '5' }))
      deliveries.markFailed(2, firstId, 'No')
      deliveries.saveUpload(beginPost(deliveries, 2), aNewUpload({ mediaId: '7' }))
      beginPost(deliveries, 1)

      const media = deliveries.listDeliveries().map(({ postId, attempts }) => ({
        postId,
        media: attempts.map(({ uploads }) => uploads.map(({ mediaId }) => mediaId)),
      }))

      expect(media).toEqual([
        { postId: 1, media: [[]] },
        { postId: 2, media: [['5', '6'], ['7']] },
      ])
    })
  })

  describe('findByPostingTime', () => {
    const SIX = '2027-01-02T17:00:00.000Z'
    const findPostId = () => deliveries.findByPostingTime(SIX)?.postId ?? null

    it('gives null when no attempt serves it', () => {
      beginPost(deliveries, 1, '2027-01-03T17:00:00.000Z')

      expect(findPostId()).toBeNull()
    })

    it('gives the published one when another failed for it', () => {
      deliveries.markFailed(2, beginPost(deliveries, 2, SIX), 'No')
      deliveries.markPublished(1, beginPost(deliveries, 1, SIX), aRemotePost())

      expect(findPostId()).toBe(1)
    })

    it('gives null when the post that served it was then sent by hand', () => {
      deliveries.markFailed(1, beginPost(deliveries, 1, SIX), 'No')
      beginPost(deliveries, 1)

      expect(findPostId()).toBeNull()
    })

    it('gives the one sent last when two failed for it', () => {
      deliveries.markFailed(2, beginPost(deliveries, 2, SIX), 'No')
      deliveries.markFailed(1, beginPost(deliveries, 1, SIX), 'No')

      expect(findPostId()).toBe(1)
    })
  })

  describe('isLocked', () => {
    it('is true but for a post that failed', () => {
      beginOneInEachState(deliveries)

      expect([1, 2, 3, 4].map((postId) => deliveries.isLocked(postId))).toEqual([
        true,
        true,
        true,
        false,
      ])
    })
  })

  describe('interruptAll', () => {
    it('makes the publishing post unknown, and returns it with the one unknown before', () => {
      beginOneInEachState(deliveries)
      const before = deliveries.listDeliveries()

      const unknownIds = deliveries.interruptAll()

      expect(unknownIds).toEqual([1, 2])
      expect(deliveries.listDeliveries()).toEqual([
        {
          ...before[0],
          state: 'unknown',
          doubt: { reason: 'Cullgull stopped while publishing.', checkAfter: null },
        },
        ...before.slice(1),
      ])
    })
  })
})

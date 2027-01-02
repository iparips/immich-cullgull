// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aNewUpload } from '../../testUtils/a-delivery'
import type { DeliveryRepository } from '../delivery-repository'
import { ADA, beginOneInEachState, beginPost, openDeliveries } from './open-deliveries'

describe('DeliveryRepository', () => {
  describe('begin', () => {
    let deliveries: DeliveryRepository

    beforeEach(() => {
      deliveries = openDeliveries()
    })

    it('makes a post never sent publishing, with a key and one attempt', () => {
      const delivery = deliveries.begin(1, ADA, 'Trams at night', 2)

      expect(delivery).toEqual({
        postId: 1,
        state: 'publishing',
        idempotencyKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
        failure: null,
        doubt: null,
        attempts: [expect.anything()],
        published: null,
      })
      expect(deliveries.findDelivery(1)).toEqual(delivery)
    })

    it('keeps the account, the caption and the number of photos on the attempt', () => {
      const [attempt] = deliveries.begin(1, ADA, 'Trams at night', 2).attempts

      expect(attempt).toEqual({
        id: 1,
        account: { server: 'https://pixelfed.example', id: '1', username: 'ada' },
        caption: 'Trams at night',
        photoCount: 2,
        startedAt: '2027-01-02T10:00:00.000Z',
        createSentAt: null,
        uploads: [],
      })
    })

    describe('when the post has failed', () => {
      it('makes it publishing again with the same key, no failure and a second attempt', () => {
        const attemptId = beginPost(deliveries)
        const key = deliveries.findDelivery(1)?.idempotencyKey
        deliveries.markFailed(1, attemptId, 'No')

        const delivery = deliveries.begin(1, ADA, 'Trams by day', 1)

        expect(delivery).toMatchObject({ state: 'publishing', idempotencyKey: key, failure: null })
        expect(delivery.attempts.map(({ caption }) => caption)).toEqual([
          'Trams at night',
          'Trams by day',
        ])
      })

      it('keeps the uploads of the first attempt', () => {
        const attemptId = beginPost(deliveries)
        deliveries.saveUpload(attemptId, aNewUpload({ mediaId: '5' }))
        deliveries.markFailed(1, attemptId, 'No')

        const [first, second] = deliveries.begin(1, ADA, 'Trams by day', 1).attempts

        expect(first.uploads.map(({ mediaId }) => mediaId)).toEqual(['5'])
        expect(second.uploads).toEqual([])
      })
    })

    it.each([
      ['publishing', 1],
      ['unknown', 2],
      ['published', 3],
    ])('throws and adds no attempt when the post is %s', (_, postId) => {
      beginOneInEachState(deliveries)
      const before = deliveries.findDelivery(postId)

      expect(() => deliveries.begin(postId, ADA, 'Again', 1)).toThrow(PostingRefusal)

      expect(deliveries.findDelivery(postId)).toEqual(before)
    })
  })
})

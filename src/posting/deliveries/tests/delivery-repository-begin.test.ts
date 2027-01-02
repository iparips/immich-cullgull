// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aNewAttempt, aNewUpload } from '../../testUtils/a-delivery'
import type { DeliveryRepository } from '../delivery-repository'
import { ADA, aRemotePost, beginOneInEachState, beginPost, openDeliveries } from './open-deliveries'

const A_DOUBT = { reason: 'Could not check.', checkAfter: null }

describe('DeliveryRepository', () => {
  describe('begin', () => {
    let deliveries: DeliveryRepository

    beforeEach(() => {
      deliveries = openDeliveries()
    })

    it('makes a post never sent publishing, with a key and one attempt', () => {
      const delivery = deliveries.begin(1, ADA, aNewAttempt())

      expect(delivery).toEqual({
        postId: 1,
        state: 'publishing',
        idempotencyKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
        failure: null,
        fault: null,
        doubt: null,
        attempts: [expect.anything()],
        published: null,
      })
      expect(deliveries.findDelivery(1)).toEqual(delivery)
    })

    it('keeps the account, the caption and the number of photos on the attempt', () => {
      const [attempt] = deliveries.begin(1, ADA, aNewAttempt()).attempts

      expect(attempt).toEqual({
        id: 1,
        account: { server: 'https://pixelfed.example', id: '1', username: 'ada' },
        caption: 'Trams at night',
        photoCount: 2,
        scheduledFor: null,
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

        const delivery = deliveries.begin(1, ADA, aNewAttempt({ caption: 'Trams by day' }))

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

        const [first, second] = deliveries.begin(
          1,
          ADA,
          aNewAttempt({ caption: 'Trams by day' }),
        ).attempts

        expect(first.uploads.map(({ mediaId }) => mediaId)).toEqual(['5'])
        expect(second.uploads).toEqual([])
      })
    })

    describe('when it is for a posting time', () => {
      const SIX = '2027-01-02T17:00:00.000Z'
      const beginForSix = (postId: number) =>
        deliveries.begin(postId, ADA, aNewAttempt({ scheduledFor: SIX }))

      it('keeps that time on the attempt', () => {
        expect(beginForSix(1).attempts.map(({ scheduledFor }) => scheduledFor)).toEqual([SIX])
      })

      it.each(['publishing', 'unknown', 'published'])(
        'throws and begins nothing when another post that served it is %s',
        (state) => {
          const attemptId = beginPost(deliveries, 2, SIX)
          if (state === 'unknown') deliveries.markUnknown(2, attemptId, A_DOUBT)
          if (state === 'published') deliveries.markPublished(2, attemptId, aRemotePost())

          expect(() => beginForSix(1)).toThrow(PostingRefusal.locked())

          expect(deliveries.findDelivery(1)).toBeNull()
        },
      )

      it('begins when another post that served it has failed', () => {
        deliveries.markFailed(2, beginPost(deliveries, 2, SIX), 'No')

        expect(beginForSix(1).state).toBe('publishing')
      })

      it('begins when another post that served it was then sent again by hand', () => {
        deliveries.markFailed(2, beginPost(deliveries, 2, SIX), 'No')
        beginPost(deliveries, 2)

        expect(beginForSix(1).state).toBe('publishing')
      })

      it('begins again the post that failed for it', () => {
        deliveries.markFailed(1, beginPost(deliveries, 1, SIX), 'No')

        expect(beginForSix(1).attempts).toHaveLength(2)
      })
    })

    it.each([
      ['publishing', 1],
      ['unknown', 2],
      ['published', 3],
    ])('throws and adds no attempt when the post is %s', (_, postId) => {
      beginOneInEachState(deliveries)
      const before = deliveries.findDelivery(postId)

      expect(() => deliveries.begin(postId, ADA, aNewAttempt())).toThrow(PostingRefusal)

      expect(deliveries.findDelivery(postId)).toEqual(before)
    })
  })
})

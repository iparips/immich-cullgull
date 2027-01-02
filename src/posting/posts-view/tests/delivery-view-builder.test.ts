// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aDelivery, anAttempt, aPublishedDelivery } from '../../testUtils/a-delivery'
import { DeliveryViewBuilder } from '../delivery-view-builder'

describe('DeliveryViewBuilder', () => {
  describe('build', () => {
    it.each([null, aPublishedDelivery()])(
      'returns null for a post never sent or published',
      (delivery) => {
        expect(DeliveryViewBuilder.build(delivery)).toBeNull()
      },
    )

    it('has the failure of a failed post, and whose fault it was', () => {
      const delivery = aDelivery({ state: 'failed', failure: 'No', fault: 'server' })

      expect(DeliveryViewBuilder.build(delivery)).toEqual({
        state: 'failed',
        reason: 'No',
        fault: 'server',
        checkAfter: null,
        progress: null,
      })
    })

    it('has the reason of an unknown post, and the time to check again', () => {
      const doubt = { reason: 'Could not check.', checkAfter: '2027-01-02T10:10:00.000Z' }

      expect(DeliveryViewBuilder.build(aDelivery({ state: 'unknown', doubt }))).toEqual({
        state: 'unknown',
        reason: 'Could not check.',
        fault: null,
        checkAfter: '2027-01-02T10:10:00.000Z',
        progress: null,
      })
    })

    it.each([
      ['sending its photos', null, false],
      ['making the post', '2027-01-02T10:00:02.000Z', true],
    ])('has the progress of a post that is %s', (_, createSentAt, isCreating) => {
      const attempts = [anAttempt({ id: 1 }), anAttempt({ id: 2, photoCount: 2, createSentAt })]

      expect(DeliveryViewBuilder.build(aDelivery({ state: 'publishing', attempts }))).toEqual({
        state: 'publishing',
        reason: null,
        fault: null,
        checkAfter: null,
        progress: { sentPhotos: 1, totalPhotos: 2, isCreating },
      })
    })
  })
})

import { describe, expect, it } from 'vitest'
import { aQueueView } from '../../../../testUtils/a-posts-view'
import { ZonedTimes } from '../../../zoned-times'
import { QueueText } from '../queue-text'

const times = new ZonedTimes('Europe/Paris')
const MONDAY = '2027-01-04T17:00:00.000Z'
const TUESDAY = '2027-01-05T17:00:00.000Z'
const WEDNESDAY = '2027-01-06T17:00:00.000Z'

describe('QueueText', () => {
  describe('listUpcoming', () => {
    it('says when the next and the last of the queued groups go out', () => {
      const view = aQueueView({ postIds: [1, 2], dates: [MONDAY, TUESDAY, WEDNESDAY] })

      expect(QueueText.listUpcoming(view, times)).toEqual([
        'One group goes out each time. Next: Mon 4 January 2027, 18:00 Europe/Paris (UTC+1).',
        'With 2 groups queued, the last goes out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1).',
      ])
    })

    it('says only when the next goes out when no group is queued', () => {
      expect(QueueText.listUpcoming(aQueueView({ dates: [MONDAY] }), times)).toEqual([
        'One group goes out each time. Next: Mon 4 January 2027, 18:00 Europe/Paris (UTC+1).',
      ])
    })

    it('says that the Queue is paused', () => {
      expect(QueueText.listUpcoming(aQueueView({ pausedBy: 'user' }), times)).toEqual([
        'The Queue is paused.',
      ])
    })

    it('says nothing when no day is chosen', () => {
      expect(QueueText.listUpcoming(aQueueView(), times)).toEqual([])
    })
  })
})

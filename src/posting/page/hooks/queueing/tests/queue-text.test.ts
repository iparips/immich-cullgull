import { describe, expect, it } from 'vitest'
import { anAccountView } from '../../../../testUtils/a-pixelfed-account'
import { aQueueView } from '../../../../testUtils/a-posts-view'
import { ZonedTimes } from '../../../zoned-times'
import { QueueText } from '../queue-text'

const times = new ZonedTimes('Europe/Paris')
const MONDAY = '2027-01-04T17:00:00.000Z'
const TUESDAY = '2027-01-05T17:00:00.000Z'
const WEDNESDAY = '2027-01-06T17:00:00.000Z'

describe('QueueText', () => {
  describe('describeTimes', () => {
    it.each([
      [[5, 1, 3], 'Monday, Wednesday and Friday at 18:00 Europe/Paris'],
      [[0], 'Sunday at 18:00 Europe/Paris'],
      [[0, 1, 2, 3, 4, 5, 6], 'Every day at 18:00 Europe/Paris'],
      [[], 'No posting times yet.'],
    ])('names the days %j from Monday', (weekdays, expected) => {
      const saved = { weekdays, clockTime: '18:00', timeZone: 'Europe/Paris' }

      expect(QueueText.describeTimes(saved)).toBe(expected)
    })

    it('says so when nothing was ever saved', () => {
      expect(QueueText.describeTimes(null)).toBe('No posting times yet.')
    })
  })

  describe('describeCount', () => {
    it('counts the groups, and says when the last goes out', () => {
      const view = aQueueView({ postIds: [1, 2], dates: [MONDAY, TUESDAY, WEDNESDAY] })

      expect(QueueText.describeCount(view, times)).toBe(
        '2 groups. The last goes out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1).',
      )
    })

    it('only counts them while there are no dates', () => {
      expect(QueueText.describeCount(aQueueView({ postIds: [1] }), times)).toBe('1 group.')
    })

    it('says how to queue one when there is none', () => {
      expect(QueueText.describeCount(aQueueView({ dates: [MONDAY] }), times)).toBe(
        'No group is queued. Approve one on its page, under Groups.',
      )
    })
  })

  describe('describePause', () => {
    it.each([
      [null, null],
      ['user', 'Paused. Nothing goes out.'],
      [
        'access',
        'Paused, since Cullgull has lost its access to Pixelfed. Connect again, and the Queue goes on.',
      ],
      [
        'account',
        'Paused, since another account is connected. Press "Resume" to post these groups to @ada on pixelfed.example.',
      ],
    ] as const)('says why when it is paused by %s', (pausedBy, expected) => {
      expect(QueueText.describePause(aQueueView({ pausedBy }), anAccountView())).toBe(expected)
    })

    it('leaves the account out until it is read', () => {
      expect(QueueText.describePause(aQueueView({ pausedBy: 'account' }), null)).toBe(
        'Paused, since another account is connected. Press "Resume" to post these groups to it.',
      )
    })
  })

  describe('describeOwnPause', () => {
    it.each([
      ['access', 'Cullgull has lost its access to Pixelfed.'],
      ['account', 'Another account is connected.'],
      ['user', null],
      [null, null],
    ] as const)('says why when it is paused by %s', (pausedBy, expected) => {
      expect(QueueText.describeOwnPause(pausedBy)).toBe(expected)
    })
  })

  describe('describeQueued', () => {
    it.each([
      [[], [MONDAY], null],
      [[1], [], '1 group is queued.'],
      [
        [1, 2],
        [MONDAY, TUESDAY],
        '2 groups are queued. The last goes out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1).',
      ],
    ])('says how many are queued, and until when: %j at %j', (postIds, dates, expected) => {
      expect(QueueText.describeQueued(aQueueView({ postIds, dates }), times)).toBe(expected)
    })
  })

  describe('describeExpiry', () => {
    const view = aQueueView({ postIds: [1, 2], dates: [MONDAY, TUESDAY, WEDNESDAY] })

    it('warns when access ends before the last queued group goes out', () => {
      const account = anAccountView({ expiresAt: '2027-01-05T10:00:00.000Z' })

      expect(QueueText.describeExpiry(view, account, times)).toBe(
        'Access to Pixelfed expires on 5 January 2027 Europe/Paris. Connect again before then, or the groups after it wait.',
      )
    })

    it('says nothing when it ends later', () => {
      const account = anAccountView({ expiresAt: '2027-01-06T10:00:00.000Z' })

      expect(QueueText.describeExpiry(view, account, times)).toBeNull()
    })

    it('says nothing while there are no dates', () => {
      expect(QueueText.describeExpiry(aQueueView({ postIds: [1] }), anAccountView(), times)).toBe(
        null,
      )
    })
  })

  describe('describeApproval', () => {
    it('says when the group that joined last goes out', () => {
      const view = aQueueView({ postIds: [1, 2], dates: [MONDAY, TUESDAY, WEDNESDAY] })

      expect(QueueText.describeApproval('Trams', view, times)).toBe(
        'Trams goes out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1)',
      )
    })

    it('only says that it is queued while there are no dates', () => {
      expect(QueueText.describeApproval('Trams', aQueueView({ postIds: [1] }), times)).toBe(
        'Trams is in the Queue',
      )
    })
  })

  describe('describeJoining', () => {
    const saved = { weekdays: [1], clockTime: '18:00', timeZone: 'Europe/Paris' }

    it('says when a group that joins now would go out', () => {
      const view = aQueueView({ times: saved, postIds: [1], dates: [MONDAY, TUESDAY] })

      expect(QueueText.describeJoining(view, times)).toBe(
        'Would go out on Tue 5 January 2027, 18:00 Europe/Paris (UTC+1)',
      )
    })

    it('says that it would wait for posting times', () => {
      expect(QueueText.describeJoining(aQueueView(), times)).toBe(
        'Approved groups wait until you choose posting times.',
      )
    })

    it('says that the Queue is paused', () => {
      const view = aQueueView({ times: saved, pausedBy: 'user' })

      expect(QueueText.describeJoining(view, times)).toBe('The Queue is paused.')
    })
  })

  describe('describePlace', () => {
    it.each([
      [MONDAY, 'Goes out on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1)'],
      [null, 'Queued'],
    ])('says when a queued group goes out at %s', (date, expected) => {
      expect(QueueText.describePlace(date, times)).toBe(expected)
    })
  })

  describe('describeRemoval', () => {
    it('says when the group left, and why', () => {
      const removal = { postId: 1, name: 'Trams', reason: 'A photo was edited.', removedAt: MONDAY }

      expect(QueueText.describeRemoval(removal, 'It', times)).toBe(
        'It left the Queue on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1). A photo was edited.',
      )
    })
  })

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

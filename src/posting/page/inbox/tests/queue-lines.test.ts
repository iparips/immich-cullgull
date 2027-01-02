import { describe, expect, it } from 'vitest'
import { aGroupView, aPhotoView, aPostsView, aQueueView } from '../../../testUtils/a-posts-view'
import { aTurnView } from '../../../testUtils/a-turn-view'
import type { QueueView } from '../../../wire/models/queue-view'
import { ZonedTimes } from '../../zoned-times'
import { QueueLines } from '../queue-lines'

describe('QueueLines', () => {
  const MONDAY = '2027-01-04T17:00:00.000Z'
  const EARLIER = '2026-12-30T17:00:00.000Z'
  const trouble = 'Could not reach pixelfed.example.'
  const openQueue = { label: 'Open Queue', href: '#/queue' }
  const groups = [
    aGroupView({ postId: 1, title: 'Boats' }),
    aGroupView({ postId: 2, title: 'Trams', photos: [aPhotoView({ preparedKey: 'key-2' })] }),
  ]
  const build = (queue: Partial<QueueView>) =>
    new QueueLines(aPostsView({ groups, queue: aQueueView(queue) }), new ZonedTimes('Europe/Paris'))

  describe('listUrgent', () => {
    it.each([
      ['access', 'Cullgull has lost its access to Pixelfed.'],
      ['account', 'Another account is connected.'],
    ] as const)('gives the pause alone when it is paused by %s', (pausedBy, reason) => {
      const turn = aTurnView({ outcome: 'unsent', trouble })

      expect(build({ pausedBy, turn, postIds: [2] }).listUrgent()).toEqual([
        { title: 'The Queue is paused', reason, step: openQueue, pictureKey: null },
      ])
    })

    it('gives none while the user has paused it, also with a group unsent', () => {
      const turn = aTurnView({ outcome: 'unsent', trouble })

      expect(build({ pausedBy: 'user', turn, postIds: [2] }).listUrgent()).toEqual([])
    })

    it.each([
      ['has ended', aTurnView({ outcome: 'unsent', trouble })],
      ['is followed by one that tries again', aTurnView({ trouble, troubleSince: EARLIER })],
    ])('names the first group when an unsent turn %s', (_, turn) => {
      expect(build({ turn, postIds: [2, 1] }).listUrgent()).toEqual([
        {
          title: 'Trams',
          reason:
            'Not sent yet. Could not reach pixelfed.example. It goes out at the next posting time.',
          step: openQueue,
          pictureKey: 'key-2',
        },
      ])
    })

    it.each([
      ['while its first tries go on', { troubleSince: '2027-01-01T17:00:01.000Z' }],
      ['when the turn sent a group', { outcome: 'published', troubleSince: EARLIER }],
    ] as const)('gives none %s', (_, fields) => {
      expect(build({ turn: aTurnView(fields), postIds: [2] }).listUrgent()).toEqual([])
    })

    it('gives none when no group is queued any more', () => {
      expect(build({ turn: aTurnView({ outcome: 'unsent' }) }).listUrgent()).toEqual([])
    })
  })

  describe('listOther', () => {
    it('says that nothing goes out while it is empty', () => {
      expect(build({ dates: [MONDAY] }).listOther()).toEqual([
        {
          title: 'The Queue is empty',
          reason: 'Nothing goes out on Mon 4 January 2027, 18:00 Europe/Paris (UTC+1).',
          step: { label: 'Review groups', href: '#/groups' },
          pictureKey: null,
        },
      ])
    })

    it.each([
      ['a group is queued', { postIds: [1], dates: [MONDAY] }],
      ['there is no date', {}],
    ])('gives none when %s', (_, queue) => {
      expect(build(queue).listOther()).toEqual([])
    })

    it('gives each group that left and is not in the album', () => {
      const aRemoval = (postId: number, name: string) => {
        return { postId, name, reason: 'It has no photo.', removedAt: MONDAY }
      }

      const lines = build({ removals: [aRemoval(1, 'Boats'), aRemoval(9, 'Figs')] }).listOther()

      const reason = 'It left the Queue. It has no photo.'
      expect(lines).toEqual([{ title: 'Figs', reason, step: openQueue, pictureKey: null }])
    })
  })
})

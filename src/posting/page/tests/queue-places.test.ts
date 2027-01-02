import { describe, expect, it } from 'vitest'
import { aGroupView, aPostsView, aQueueView } from '../../testUtils/a-posts-view'
import { aSuggestionView } from '../../testUtils/a-suggestion'
import type { QueueView } from '../../wire/models/queue-view'
import { QueuePlaces } from '../queue-places'

const MONDAY = '2027-01-04T17:00:00.000Z'
const TUESDAY = '2027-01-05T17:00:00.000Z'
const WEDNESDAY = '2027-01-06T17:00:00.000Z'
const groups = [1, 2, 3].map((postId) => aGroupView({ postId }))
const aRemoval = (postId: number) => ({
  postId,
  name: 'Market day',
  reason: 'A photo was edited.',
  removedAt: MONDAY,
})
const aPlaces = (queue: Partial<QueueView>) =>
  new QueuePlaces(aPostsView({ groups, queue: aQueueView(queue) }))
const readIds = (items: readonly { postId: number }[]) => items.map(({ postId }) => postId)

describe('QueuePlaces', () => {
  it('lists the groups that are not queued from listOpen', () => {
    expect(readIds(aPlaces({ postIds: [2] }).listOpen())).toEqual([1, 3])
  })

  it('lists the queued ones in the order they go out from listQueued', () => {
    expect(readIds(aPlaces({ postIds: [3, 1] }).listQueued())).toEqual([3, 1])
  })

  it('tells a queued group from one that is not from isQueued', () => {
    const places = aPlaces({ postIds: [2] })

    expect([places.isQueued(2), places.isQueued(1)]).toEqual([true, false])
  })

  it.each([
    ['failed', 'server', [2], true],
    ['failed', 'absent', [2], true],
    ['failed', 'group', [2], false],
    ['failed', 'server', [], false],
    ['unknown', null, [2], false],
  ] as const)('tells from isRetried for %s by %s, with %j queued', (state, fault, postIds, is) => {
    const delivery = { state, reason: null, fault, checkAfter: null, progress: null }

    expect(aPlaces({ postIds }).isRetried(aGroupView({ postId: 2, delivery }))).toBe(is)
  })

  it('gives why a group left from findRemoval, and null for one that did not', () => {
    const places = aPlaces({ removals: [aRemoval(2)] })

    expect([places.findRemoval(2), places.findRemoval(1)]).toEqual([aRemoval(2), null])
  })

  it('leaves out those in the album from listRemovalsOutsideAlbum', () => {
    const places = aPlaces({ removals: [aRemoval(2), aRemoval(9)] })

    expect(places.listRemovalsOutsideAlbum()).toEqual([aRemoval(9)])
  })

  describe('findDate', () => {
    it("gives the date of the group's place", () => {
      const places = aPlaces({ postIds: [3, 1], dates: [MONDAY, TUESDAY, WEDNESDAY] })

      expect(places.findDate(1)).toBe(TUESDAY)
    })

    it('gives null for a group that is not queued', () => {
      expect(aPlaces({ postIds: [3], dates: [MONDAY, TUESDAY] }).findDate(1)).toBeNull()
    })

    it('gives null while there are no dates', () => {
      expect(aPlaces({ postIds: [3] }).findDate(3)).toBeNull()
    })
  })

  describe('findNextOpen', () => {
    it('gives the one after it, past those that are queued', () => {
      expect(aPlaces({ postIds: [2] }).findNextOpen(1)?.postId).toBe(3)
    })

    it('gives one to review before a nearer one that is not', () => {
      const suggestion = aSuggestionView({ isToReview: true })
      const view = aPostsView({
        groups: [groups[0], groups[1], aGroupView({ postId: 3, suggestion })],
      })

      expect(new QueuePlaces(view).findNextOpen(1)?.postId).toBe(3)
    })

    it('goes round to the first after the last', () => {
      expect(aPlaces({}).findNextOpen(3)?.postId).toBe(1)
    })

    it('gives null for the only one', () => {
      expect(aPlaces({ postIds: [1, 2] }).findNextOpen(3)).toBeNull()
    })

    it.each(['publishing', 'unknown'] as const)('passes over one that is %s', (state) => {
      const delivery = { state, reason: null, fault: null, checkAfter: null, progress: null }
      const view = aPostsView({
        groups: [groups[0], aGroupView({ postId: 2, delivery }), groups[2]],
      })

      expect(new QueuePlaces(view).findNextOpen(1)?.postId).toBe(3)
    })
  })
})

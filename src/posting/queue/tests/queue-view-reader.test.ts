// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { DeliveryRepository } from '../../deliveries'
import { PostRepository } from '../../groups'
import { PostingTimesRepository } from '../../settings'
import { PostingTimes } from '../../settings/models/posting-times'
import { aFoundGroup } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { publishPost, sendPhotos } from '../../testUtils/publish-post'
import { ApprovedPhotos } from '../approved-photos'
import { QueueState } from '../models/queue-state'
import type { QueueStores } from '../models/queue-stores'
import { QueueRepository } from '../queue-repository'
import { QueueStateRepository } from '../queue-state-repository'
import { QueueViewReader } from '../queue-view-reader'
import { TurnRepository } from '../turn-repository'

const SATURDAY = '2027-01-02T10:00:00.000Z'
const MONDAY = '2027-01-04T17:00:00.000Z'
const FRIDAY = '2027-01-08T17:00:00.000Z'
const NEXT_MONDAY = '2027-01-11T17:00:00.000Z'
const OPENED_AT = '2027-01-04T17:00:10.000Z'

/** Trams, which has a title, and boats are queued, for Mondays and Fridays at 18:00 in Paris. */
describe('QueueViewReader', () => {
  let stores: QueueStores
  let times: PostingTimesRepository
  let posts: PostRepository
  let deliveries: DeliveryRepository
  let reader: QueueViewReader

  beforeEach(() => {
    const database = openTestDatabase()
    const nowFn = () => Date.parse(OPENED_AT)
    stores = {
      queue: new QueueRepository(database, nowFn),
      turns: new TurnRepository(database, nowFn),
      states: new QueueStateRepository(database),
    }
    times = new PostingTimesRepository(database)
    posts = new PostRepository(database)
    deliveries = new DeliveryRepository(database, nowFn)
    reader = new QueueViewReader(stores, times, posts, deliveries)
    posts.savePost('cullgull/2026-12/trams', 'Trams')
    posts.saveFound([aFoundGroup(), aFoundGroup({ tagName: 'cullgull/2026-12/boats' })])
    stores.queue.add(1, new ApprovedPhotos({}), null)
    stores.queue.add(2, new ApprovedPhotos({}), null)
    stores.states.save(new QueueState(null, SATURDAY, null))
    times.save(new PostingTimes([1, 5], '18:00', 'Europe/Paris'))
  })

  describe('read', () => {
    it('gives the groups in order, and a date for each and for one that would join', () => {
      expect(reader.read()).toEqual({
        postIds: [1, 2],
        dates: [MONDAY, FRIDAY, NEXT_MONDAY],
        times: { weekdays: [1, 5], clockTime: '18:00', timeZone: 'Europe/Paris' },
        pausedBy: null,
        removals: [],
        turn: null,
      })
    })

    it('gives the first place to an open turn, at its next try', () => {
      stores.turns.open(MONDAY)
      stores.turns.saveNextTry(MONDAY, '2027-01-04T17:05:10.000Z', 'server')

      expect(reader.read().dates).toEqual(['2027-01-04T17:05:10.000Z', FRIDAY, NEXT_MONDAY])
    })

    it('gives the first place to an open turn from when it opened, without a next try', () => {
      stores.turns.open(MONDAY)

      expect(reader.read().dates).toEqual([OPENED_AT, FRIDAY, NEXT_MONDAY])
    })

    it.each([
      ['it is paused', () => stores.states.save(new QueueState('user', SATURDAY, null))],
      ['no day is chosen', () => times.save(new PostingTimes([], '18:00', 'Europe/Paris'))],
      ['no group was ever approved', () => stores.states.save(new QueueState(null, null, null))],
    ])('gives no dates when %s, whatever turn is open', (_, prepareFn) => {
      stores.turns.open(MONDAY)
      prepareFn()

      expect(reader.read().dates).toEqual([])
    })

    it('leaves out a group that is published and not taken out yet', () => {
      publishPost(deliveries, 1, ['photo-1'])

      expect(reader.read().postIds).toEqual([2])
    })

    it('names each group that left by its title, or else by its tag', () => {
      stores.queue.remove(1, 'A photo joined it.')
      stores.queue.remove(2, 'A photo left it.')

      expect(reader.read().removals).toEqual([
        { postId: 1, name: 'Trams', reason: 'A photo joined it.', removedAt: OPENED_AT },
        { postId: 2, name: '2026-12/boats', reason: 'A photo left it.', removedAt: OPENED_AT },
      ])
    })

    it('leaves out the reason of a group that was published since', () => {
      stores.queue.remove(1, 'A photo joined it.')
      publishPost(deliveries, 1, ['photo-1'])

      expect(reader.read().removals).toEqual([])
    })

    it('names the post that an open turn sent last', () => {
      stores.turns.open(MONDAY)
      const attemptId = sendPhotos(deliveries, 1, ['photo-1'], MONDAY)
      deliveries.markFailed(1, attemptId, 'No', 'server')

      expect(reader.read().turn).toMatchObject({ outcome: null, postId: 1, name: 'Trams' })
    })

    it('names the post that a turn ended with, and no post for one that sent none', () => {
      stores.turns.open(MONDAY)
      expect(reader.read().turn).toMatchObject({ postId: null, name: null })

      stores.turns.end(MONDAY, 'refused', 2)

      expect(reader.read().turn).toEqual({
        dueAt: MONDAY,
        openedAt: OPENED_AT,
        nextTryAt: null,
        waitsFor: null,
        trouble: null,
        troubleSince: null,
        outcome: 'refused',
        postId: 2,
        name: '2026-12/boats',
        endedAt: OPENED_AT,
      })
    })
  })
})

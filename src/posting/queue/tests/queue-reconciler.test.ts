// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { AttemptFinder, DeliveryRepository } from '../../deliveries'
import type { Fault } from '../../deliveries/models/fault'
import { PostRepository } from '../../groups'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { ApprovedPhotos } from '../approved-photos'
import { QueueReconciler } from '../queue-reconciler'
import { QueueRepository } from '../queue-repository'

const MONDAY = '2027-01-04T17:00:00.000Z'
const ADA = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
const [a, b, c] = ['a', 'b', 'c'].map((assetId) => aFoundPhoto({ assetId }))

/** Post 1 is queued with photos a and b. */
describe('QueueReconciler', () => {
  let posts: PostRepository
  let deliveries: DeliveryRepository
  let queue: QueueRepository
  let reconciler: QueueReconciler
  const isQueued = () => queue.list().length === 1
  const readAlbum = (...photos: (typeof a)[]) => {
    posts.saveFound([aFoundGroup({ photos })])
    reconciler.handleImported()
  }
  const begin = (scheduledFor: string | null) =>
    AttemptFinder.getLast(deliveries.begin(1, ADA, aNewAttempt({ scheduledFor }))).id
  const fail = (scheduledFor: string | null, fault: Fault) =>
    deliveries.markFailed(1, begin(scheduledFor), 'No', fault)
  const doubt = (attemptId: number) =>
    deliveries.markUnknown(1, attemptId, { reason: 'No answer.', checkAfter: null })

  beforeEach(() => {
    const database = openTestDatabase()
    posts = new PostRepository(database)
    deliveries = new DeliveryRepository(database, Date.now)
    queue = new QueueRepository(database, Date.now)
    reconciler = new QueueReconciler(queue, posts, deliveries)
    posts.saveFound([aFoundGroup({ photos: [a, b] })])
    queue.add(1, new ApprovedPhotos({ a: 'AAAA', b: 'AAAA' }), null)
  })

  describe('handleImported', () => {
    it('keeps a group when only the order of its photos changed', () => {
      readAlbum(b, a)

      expect(isQueued()).toBe(true)
    })

    it('takes out a group that a photo joined, and says so', () => {
      readAlbum(a, b, c)

      expect(isQueued()).toBe(false)
      expect(queue.listRemovals()).toMatchObject([{ postId: 1, reason: 'A photo joined it.' }])
    })

    it('keeps a changed group while it is unknown, and takes it out once it has failed', () => {
      const attemptId = begin(MONDAY)
      doubt(attemptId)

      readAlbum(a)
      expect(isQueued()).toBe(true)

      deliveries.markFailed(1, attemptId, 'No', 'absent')
      reconciler.handleImported()
      expect(isQueued()).toBe(false)
    })
  })

  describe('dropSent', () => {
    it.each([
      [
        'is published',
        () =>
          deliveries.markPublished(1, begin(MONDAY), {
            id: '77',
            url: 'https://pixelfed.example/p/ada/77',
            createdAt: null,
            mediaIds: null,
          }),
      ],
      ['is publishing by hand', () => void begin(null)],
      ['is unknown by hand', () => doubt(begin(null))],
      ['failed at a posting time by its own fault', () => fail(MONDAY, 'group')],
    ])('takes out a group that %s, with no reason', (_, sendFn) => {
      sendFn()

      reconciler.dropSent()

      expect(isQueued()).toBe(false)
      expect(queue.listRemovals()).toEqual([])
    })

    it.each([
      ['was never sent', () => {}],
      ['is unknown for a posting time', () => doubt(begin(MONDAY))],
      ['failed at a posting time by the fault of a server', () => fail(MONDAY, 'server')],
      ['failed by hand', () => fail(null, 'group')],
    ])('keeps a group that %s', (_, sendFn) => {
      sendFn()

      reconciler.dropSent()

      expect(isQueued()).toBe(true)
    })

    it('keeps a group that failed by its own fault and was then approved again', () => {
      fail(MONDAY, 'group')
      queue.add(1, new ApprovedPhotos({ a: 'AAAA', b: 'AAAA' }), 1)

      reconciler.dropSent()

      expect(isQueued()).toBe(true)
    })
  })
})

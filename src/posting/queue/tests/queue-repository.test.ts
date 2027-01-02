// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { ApprovedPhotos } from '../approved-photos'
import { QueueRepository } from '../queue-repository'

const NOW = '2027-01-02T10:00:00.000Z'
const photos = new ApprovedPhotos({ a: 'AAAA' })

describe('QueueRepository', () => {
  let queue: QueueRepository
  const listIds = () => queue.list().map(({ postId }) => postId)

  beforeEach(() => {
    const database = openTestDatabase()
    database.exec("INSERT INTO post (tag_name) VALUES ('a'), ('b'), ('c'), ('d')")
    queue = new QueueRepository(database, () => Date.parse(NOW))
    queue.add(2, photos, 7)
    queue.add(1, photos, null)
  })

  it('tells a queued group from one that is not from isQueued', () => {
    expect([queue.isQueued(2), queue.isQueued(3)]).toEqual([true, false])
  })

  describe('add', () => {
    it('puts a group last, with its photos and the attempt before it', () => {
      expect(queue.list()).toEqual([
        { postId: 2, photos: { versions: { a: 'AAAA' } }, lastAttemptId: 7, editedAt: null },
        { postId: 1, photos: { versions: { a: 'AAAA' } }, lastAttemptId: null, editedAt: null },
      ])
    })

    it('keeps the place of a queued group, and takes its new photos as not edited', () => {
      queue.markEdited(2)

      queue.add(2, new ApprovedPhotos({ b: 'BBBB' }), 8)

      expect(listIds()).toEqual([2, 1])
      expect(queue.list()[0]).toEqual({
        postId: 2,
        photos: { versions: { b: 'BBBB' } },
        lastAttemptId: 8,
        editedAt: null,
      })
    })

    it('deletes the reason that the group left for before', () => {
      queue.remove(1, 'A photo joined it.')

      queue.add(1, photos, null)

      expect(queue.listRemovals()).toEqual([])
    })
  })

  describe('remove', () => {
    it('keeps the reason with its time when there is one', () => {
      queue.remove(1, 'A photo joined it.')

      expect(listIds()).toEqual([2])
      expect(queue.listRemovals()).toEqual([
        { postId: 1, reason: 'A photo joined it.', removedAt: NOW },
      ])
    })

    it('keeps no reason when there is none', () => {
      queue.remove(1)

      expect(listIds()).toEqual([2])
      expect(queue.listRemovals()).toEqual([])
    })

    it('keeps no reason for a group that is not queued', () => {
      queue.remove(3, 'A photo joined it.')

      expect(queue.listRemovals()).toEqual([])
    })
  })

  describe('arrange', () => {
    beforeEach(() => queue.add(3, photos, null))

    it('gives the order of the groups named', () => {
      queue.arrange([3, 1, 2])

      expect(listIds()).toEqual([3, 1, 2])
    })

    it('leaves out a group that is not queued, and one named twice', () => {
      queue.arrange([3, 4, 1, 3, 2])

      expect(listIds()).toEqual([3, 1, 2])
    })

    it('puts a queued group it does not name last', () => {
      queue.arrange([3, 1])

      expect(listIds()).toEqual([3, 1, 2])
    })
  })

  describe('markEdited', () => {
    it('keeps the time for a queued group, and does nothing for another', () => {
      queue.markEdited(1)
      queue.markEdited(3)

      expect(queue.list().map(({ postId, editedAt }) => [postId, editedAt])).toEqual([
        [2, null],
        [1, NOW],
      ])
    })
  })

  describe('dismiss', () => {
    it('lists the reason no more', () => {
      queue.remove(1, 'A photo joined it.')

      queue.dismiss(1)

      expect(queue.listRemovals()).toEqual([])
    })
  })
})

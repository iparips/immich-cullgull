// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import { anAlbum, aQueuedDatabase, aSchedule, type Schedule } from '../../testUtils/a-schedule'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const MINUTE_MS = 60_000
const DAY = 24 * 60
const DUE_AT = '2027-01-02T17:00:00.000Z'
const UPLOAD = 'POST /api/v2/media'
const CREATE = 'POST /api/v1/statuses'

/**
 * Trams and boats are queued for 18:00 in Paris each day. Cullgull stops when the database takes no
 * more changes, and a second schedule over the same database is the restart.
 */
describe('One group for each posting time', () => {
  const album = anAlbum('trams', 'boats')
  let nowMs: number
  let database: SqlDatabase
  let server: FakePixelfedServer
  let schedule: Schedule

  const crash = (): never => {
    database.exec('PRAGMA query_only = ON')
    throw new TypeError('Cullgull stopped')
  }
  const crashAt = (route: string) => server.answerNext(route, crash)
  const start = () => aSchedule(database, server.fetchFn, () => nowMs, album)
  const runUntilStopped = () => schedule.runner.runDue().catch(() => {})
  const listQueued = () => schedule.queue.list().map(({ postId }) => postId)
  const listStates = () =>
    [1, 2].map((postId) => schedule.deliveries.findDelivery(postId)?.state ?? null)

  const runAfter = (minutes: number) => {
    nowMs += minutes * MINUTE_MS
    return schedule.runner.runDue()
  }

  async function restartAfter(minutes: number): Promise<void> {
    database.exec('PRAGMA query_only = OFF')
    nowMs += minutes * MINUTE_MS
    schedule = await start()
    await schedule.checker.recover()
    await runUntilStopped()
  }

  const publishNow = async (postId: number) => (await schedule.publisher.publish(postId)).finished

  beforeEach(async () => {
    nowMs = Date.parse(DUE_AT)
    database = await aQueuedDatabase(album)
    server = aFakePixelfedServer(() => nowMs)
    schedule = await start()
  })

  /** Whatever happened, no group has two posts. */
  afterEach(() => {
    const statement = database.prepare('SELECT asset_id FROM upload WHERE media_id = ?')
    const photos = server.posts.map(({ mediaIds }) => statement.get(mediaIds[0]))
    expect(new Set(photos.map((row) => JSON.stringify(row))).size).toBe(server.posts.length)
  })

  describe('after a stop', () => {
    it('sends the first group once when it was stopped over the posting time', async () => {
      await runAfter(-1)

      await restartAfter(2)

      expect(server.posts).toHaveLength(1)
      expect(listStates()).toEqual(['published', null])
    })

    it('sends one group at the next try when it stopped before the album was read', async () => {
      schedule.readGroupsFn.mockImplementationOnce(() => crash())
      await runUntilStopped()

      await restartAfter(1)
      expect(server.posts).toHaveLength(0)

      await runAfter(4)
      expect(server.posts).toHaveLength(1)
    })

    it('sends the group once at the next try when it stopped at an upload', async () => {
      crashAt(UPLOAD)
      await runUntilStopped()

      await restartAfter(1)
      expect(listStates()).toEqual(['failed', null])

      await runAfter(4)
      expect(server.posts).toHaveLength(1)
      expect(listStates()).toEqual(['published', null])
    })

    it('sends the group once when the final request made no post', async () => {
      crashAt(CREATE)
      await runUntilStopped()

      await restartAfter(11)

      expect(server.posts).toHaveLength(1)
      expect(listStates()).toEqual(['published', null])
    })

    it('sends no second request when the post was made', async () => {
      server.answerNext(CREATE, async (request) => {
        await server.fetchFn(`https://pixelfed.example/api/v1/statuses`, request.init)
        return crash()
      })
      await runUntilStopped()
      const sentBefore = server.countRequests(CREATE)

      await restartAfter(1)

      expect(listStates()).toEqual(['published', null])
      expect(server.countRequests(CREATE)).toBe(sentBefore)
      await runAfter(DAY - 2)
      expect(server.posts).toHaveLength(1)
      await runAfter(1)
      expect(server.posts).toHaveLength(2)
    })

    it('ends the turn when the post was saved and the turn was not', async () => {
      vi.spyOn(schedule.turns, 'end').mockImplementationOnce(crash)
      await runUntilStopped()

      await restartAfter(1)

      expect(schedule.turns.find()).toMatchObject({ outcome: 'published', postId: 1 })
      await runAfter(DAY - 2)
      expect(server.posts).toHaveLength(1)
      await runAfter(1)
      expect(server.posts).toHaveLength(2)
    })

    it('sends no more often than the saved tries allow when every try stops it', async () => {
      crashAt(UPLOAD)
      await runUntilStopped()

      await Array.from({ length: 60 }).reduce<Promise<void>>(async (earlier) => {
        await earlier
        crashAt(UPLOAD)
        await restartAfter(3)
      }, Promise.resolve())

      expect(server.countRequests(UPLOAD)).toBe(4)
      expect(server.posts).toHaveLength(0)
    })
  })

  describe('with the clock', () => {
    it('sends one group after a night asleep, and the second at the next posting time', async () => {
      await runAfter(14 * 60)
      expect(server.posts).toHaveLength(1)

      await runAfter(10 * 60 - 1)
      expect(server.posts).toHaveLength(1)

      await runAfter(1)
      expect(server.posts).toHaveLength(2)
    })

    it('sends one group after three days asleep', async () => {
      await runAfter(3 * DAY + 1)
      await runAfter(1)

      expect(server.posts).toHaveLength(1)
    })

    it('sends no second group when the clock is set back after the post', async () => {
      await runAfter(0)

      await runAfter(-120)
      await runAfter(120)

      expect(server.posts).toHaveLength(1)
    })

    it('sends no second group for a time that comes again after "Resume"', async () => {
      await runAfter(0)
      nowMs -= 120 * MINUTE_MS
      schedule.queueSwitch.pause('user')
      schedule.queueSwitch.resume()

      await runAfter(120)

      expect(server.posts).toHaveLength(1)
      expect(listQueued()).toEqual([2])
    })
  })

  describe('with "Publish now"', () => {
    it('sends the second when the first was begun while the turn read the album', async () => {
      const begun: Promise<void>[] = []
      schedule.readGroupsFn.mockImplementationOnce(async (albumId) => {
        const started = await schedule.publisher.publish(1)
        begun.push(started.finished)
        return schedule.readGroupsFn(albumId)
      })

      await runAfter(0)
      await Promise.all(begun)

      expect(server.posts).toHaveLength(2)
      expect(listStates()).toEqual(['published', 'published'])
    })

    it('is refused once the turn has begun the group', async () => {
      const refusals: unknown[] = []
      server.answerNext(UPLOAD, async ({ init }) => {
        refusals.push(await publishNow(1).catch((error: unknown) => error))
        return server.fetchFn(`https://pixelfed.example/api/v2/media`, init)
      })

      await runAfter(0)

      expect(refusals).toEqual([PostingRefusal.locked()])
      expect(server.posts).toHaveLength(1)
    })

    it('sends the second group beside the turn, each once', async () => {
      await Promise.all([runAfter(0), publishNow(2)])

      expect(server.posts).toHaveLength(2)
      expect(listStates()).toEqual(['published', 'published'])
    })

    it('leaves the next try to the second when it sent the first between two tries', async () => {
      server.refuseNext(UPLOAD, 503, 'Down for repairs')
      await runAfter(0)
      await publishNow(1)

      await runAfter(5)

      expect(server.posts).toHaveLength(2)
      expect(schedule.turns.find()).toMatchObject({ outcome: 'published', postId: 2 })
    })
  })
})

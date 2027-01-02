// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PostingTimes } from '../../settings/models/posting-times'
import { anAlbum, aQueuedDatabase, aSchedule, type Schedule } from '../../testUtils/a-schedule'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const MINUTE_MS = 60_000
const DAY = 24 * 60
const DUE_AT = '2027-01-02T17:00:00.000Z'
const CREATE = 'POST /api/v1/statuses'
const LIST = 'GET /api/v1/accounts/1/statuses'

/** Trams and boats are queued for 18:00 in Paris each day. It is that time on the first day. */
describe('ScheduleRunner', () => {
  let nowMs: number
  let isPixelfedDown: boolean
  let server: FakePixelfedServer
  let schedule: Schedule
  const findTurn = () => schedule.turns.find()
  const listQueued = () => schedule.queue.list().map(({ postId }) => postId)
  const findState = (postId: number) => schedule.deliveries.findDelivery(postId)?.state
  const runDue = () => schedule.runner.runDue()
  const runAfter = (minutes: number) => {
    nowMs += minutes * MINUTE_MS
    return runDue()
  }
  const breakOff = () => {
    throw new TypeError('The connection closed')
  }

  beforeEach(async () => {
    nowMs = Date.parse(DUE_AT)
    isPixelfedDown = false
    const album = anAlbum('trams', 'boats')
    server = aFakePixelfedServer(() => nowMs)
    const fetchFn: typeof server.fetchFn = async (url, init) =>
      isPixelfedDown ? breakOff() : server.fetchFn(url, init)
    schedule = await aSchedule(await aQueuedDatabase(album), fetchFn, () => nowMs, album)
  })

  describe('runDue', () => {
    it('does nothing before the posting time', async () => {
      await runAfter(-1)

      expect(findTurn()).toBeNull()
      expect(server.posts).toEqual([])
    })

    it('sends the first group at the posting time, and logs no text or name of it', async () => {
      await runAfter(0.25)

      expect(server.posts).toMatchObject([{ caption: 'A secret caption' }])
      expect(findTurn()).toMatchObject({ outcome: 'published', postId: 1 })
      expect(listQueued()).toEqual([2])
      const { info, warn, error } = schedule.logger
      const lines = [info, warn, error].flatMap(({ mock }) => mock.calls.flat() as string[])
      expect(lines.filter((line) => line.startsWith('Posting time'))).toEqual([
        `Posting time ${DUE_AT}: opened 15 s later`,
        `Posting time ${DUE_AT}: ended as published, post 1`,
      ])
      expect(lines.join()).not.toMatch(/secret|trams/)
    })

    it('logs an album that could not be read, by the name of its error', async () => {
      schedule.readGroupsFn.mockRejectedValueOnce(new TypeError('trams.jpg'))

      await runDue()

      expect(schedule.logger.error).toHaveBeenCalledExactlyOnceWith(
        `Posting time ${DUE_AT}: album not read, TypeError`,
      )
    })

    it('sends one group when three posting times have passed', async () => {
      await runAfter(2 * DAY)
      await runAfter(1)

      expect(server.posts).toHaveLength(1)
      expect(findTurn()?.dueAt).toBe(DUE_AT)
    })

    it('uses a posting time up when the Queue is empty', async () => {
      const [trams, boats] = schedule.queue.list()
      schedule.queue.remove(trams.postId)
      schedule.queue.remove(boats.postId)
      await runDue()

      schedule.queue.add(1, trams.photos, null)
      await runAfter(1)

      expect(server.posts).toEqual([])
      await runAfter(DAY)
      expect(server.posts).toHaveLength(1)
    })

    it('sends nothing while paused, and after "Resume" only from the next posting time', async () => {
      schedule.queueSwitch.pause('user')
      await runDue()
      nowMs += MINUTE_MS
      schedule.queueSwitch.resume()
      await runDue()

      expect(server.posts).toEqual([])
      await runAfter(DAY)
      expect(server.posts).toHaveLength(1)
    })

    it('tries after 5 and 30 minutes and 2 hours, then keeps the group first as unsent', async () => {
      isPixelfedDown = true
      const nextTries: unknown[] = []
      await [0, 5, 25, 90].reduce(async (earlier, minutes) => {
        await earlier
        await runAfter(minutes)
        nextTries.push(findTurn()?.nextTryAt)
      }, Promise.resolve())

      expect(nextTries).toEqual([
        '2027-01-02T17:05:00.000Z',
        '2027-01-02T17:30:00.000Z',
        '2027-01-02T19:00:00.000Z',
        null,
      ])
      expect(findTurn()).toMatchObject({ outcome: 'unsent', troubleSince: DUE_AT })
      expect(listQueued()).toEqual([1, 2])

      isPixelfedDown = false
      await runAfter(DAY)
      expect(findTurn()).toMatchObject({ outcome: 'published', postId: 1 })
    })

    it('lets a refused group leave, and sends no other at that time', async () => {
      server.refuseNext(CREATE, 422, 'Invalid media')

      await runDue()
      await runAfter(10)

      expect(findTurn()).toMatchObject({ outcome: 'refused', postId: 1 })
      expect(listQueued()).toEqual([2])
      expect(server.posts).toEqual([])
    })

    it('pauses and keeps the group first when the token was withdrawn', async () => {
      server.refuseNext('GET /api/v1/accounts/verify_credentials', 401, 'Unauthenticated')

      await runDue()

      expect(findTurn()?.outcome).toBe('access')
      expect(schedule.states.find().pausedBy).toBe('access')
      expect(listQueued()).toEqual([1, 2])
    })

    it('ends as published without a second request when only the answer was lost', async () => {
      server.loseNextAnswer(CREATE)

      await runDue()

      expect(findTurn()?.outcome).toBe('published')
      expect(server.countRequests(CREATE)).toBe(1)
    })

    it('sends again after the look at 30 minutes when no post was made', async () => {
      server.answerNext(CREATE, breakOff)

      await runDue()
      await runAfter(5)
      expect(findTurn()).toMatchObject({ outcome: null, waitsFor: 'server' })
      expect(server.countRequests(CREATE)).toBe(1)

      await runAfter(25)
      expect(findTurn()).toMatchObject({ outcome: 'published', postId: 1 })
      expect(server.posts).toHaveLength(1)
    })

    it('lets a group leave as unknown after 2 hours when every look is unsure', async () => {
      server.answerNext(CREATE, breakOff)
      await [0, 5, 25, 90].reduce(async (earlier, minutes) => {
        await earlier
        server.answerNext(LIST, breakOff)
        await runAfter(minutes)
      }, Promise.resolve())

      expect(findTurn()).toMatchObject({ outcome: 'unknown', postId: 1 })
      expect(findState(1)).toBe('unknown')
      expect(listQueued()).toEqual([2])
    })

    it('looks for an unknown group first at the next time, and sends the next when it is found', async () => {
      server.loseNextAnswer(CREATE)
      server.answerNext(LIST, breakOff)
      await runDue()
      expect(findState(1)).toBe('unknown')

      await runAfter(DAY)

      expect([findState(1), findState(2)]).toEqual(['published', 'published'])
      expect(findTurn()).toMatchObject({ outcome: 'published', postId: 2 })
      expect(server.posts).toHaveLength(2)
      expect(listQueued()).toEqual([])
    })

    it('closes a turn that waits when new posting times are saved', async () => {
      isPixelfedDown = true
      await runDue()
      isPixelfedDown = false

      schedule.postingTimes.save(new PostingTimes([1], '18:00', 'Europe/Paris'))
      schedule.queueSwitch.restart()
      await runAfter(5)

      expect(findTurn()?.outcome).toBe('closed')
      expect(server.posts).toEqual([])
    })

    it('lets a group leave that was refused after "Pause" closed the turn', async () => {
      server.answerNext(CREATE, () => {
        schedule.queueSwitch.pause('user')
        return Response.json({ message: 'Invalid media' }, { status: 422 })
      })

      await runDue()
      await runDue()

      expect(listQueued()).toEqual([2])
    })

    it('throws when a turn never comes to an end', async () => {
      vi.spyOn(schedule.trier, 'tryNext').mockResolvedValue()

      await expect(runDue()).rejects.toThrow('A posting time took too many steps.')
    })
  })
})

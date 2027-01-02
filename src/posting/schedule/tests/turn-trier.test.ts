// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import type { FoundGroup } from '../../immich/models/found-group'
import type { SqlDatabase } from '../../store'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aFoundPhoto } from '../../testUtils/a-found-photo'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { anAlbum, aQueuedDatabase, aSchedule, type Schedule } from '../../testUtils/a-schedule'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const DUE_AT = '2027-01-02T17:00:00.000Z'
const NEXT_TRY_AT = '2027-01-02T17:05:00.000Z'

/** Trams, boats and hills are queued, and the turn of 18:00 in Paris has just begun. */
describe('TurnTrier', () => {
  let nowMs: number
  let album: FoundGroup[]
  let database: SqlDatabase
  let server: FakePixelfedServer
  let schedule: Schedule
  const findTurn = () => schedule.turns.find()
  const listQueued = () => schedule.queue.list().map(({ postId }) => postId)
  const findState = (postId: number) => schedule.deliveries.findDelivery(postId)?.state
  const tryNext = () => schedule.trier.tryNext(schedule.turns.open(DUE_AT))
  /** Does it while the turn reads the album. */
  const duringRead = (actFn: () => unknown) =>
    schedule.readGroupsFn.mockImplementationOnce(async (albumId) => {
      await actFn()
      return schedule.readGroupsFn(albumId)
    })

  beforeEach(async () => {
    nowMs = Date.parse(DUE_AT)
    album = anAlbum('trams', 'boats', 'hills')
    database = await aQueuedDatabase(album)
    server = aFakePixelfedServer(() => nowMs)
    schedule = await aSchedule(database, server.fetchFn, () => nowMs, album)
  })

  describe('tryNext', () => {
    it.each([
      [new ImmichError('Could not reach Immich.', null), 'Could not reach Immich.'],
      [new Error('Disk full'), 'Something went wrong. The server log names the error.'],
    ])('saves the trouble and sends nothing when the album fails: %s', async (error, trouble) => {
      schedule.readGroupsFn.mockRejectedValueOnce(error)

      await tryNext()

      expect(findTurn()).toMatchObject({
        firstTryAt: DUE_AT,
        nextTryAt: NEXT_TRY_AT,
        waitsFor: 'server',
        trouble,
        outcome: null,
      })
      expect(server.routes).toEqual([])
    })

    it('sends the second when a photo joined the first meanwhile', async () => {
      const [trams, ...others] = album
      const joined = { ...trams, photos: [...trams.photos, aFoundPhoto({ assetId: 'new' })] }
      album.splice(0, 3, joined, ...others)

      await tryNext()

      expect(findState(2)).toBe('published')
      expect(schedule.queue.listRemovals()).toMatchObject([
        { postId: 1, reason: 'A photo joined it.' },
      ])
    })

    it('takes out the first with its problem when it has no caption, and sends the second', async () => {
      schedule.posts.saveCaption(1, '')

      await tryNext()

      expect(findState(2)).toBe('published')
      expect(schedule.queue.listRemovals()).toMatchObject([{ postId: 1 }])
      expect(schedule.logger.warn).toHaveBeenCalledExactlyOnceWith(
        'Taken out of the Queue: post 1, stopped by a problem',
      )
    })

    it('ends as none when a problem stops every group', async () => {
      listQueued().forEach((postId) => schedule.posts.saveCaption(postId, ''))

      await tryNext()

      expect(findTurn()).toMatchObject({ outcome: 'none', postId: null })
      expect(listQueued()).toEqual([])
    })

    it('waits until 5 minutes after an edit made 2 minutes ago', async () => {
      nowMs -= 2 * 60_000
      schedule.queue.markEdited(1)
      nowMs += 2 * 60_000

      await tryNext()

      expect(findTurn()).toMatchObject({
        nextTryAt: '2027-01-02T17:03:00.000Z',
        waitsFor: 'edit',
        outcome: null,
      })
      expect(server.routes).toEqual([])
    })

    it('sends the first when it was edited before it was approved', async () => {
      schedule.queue.markEdited(1)
      const [{ photos }] = schedule.queue.list()
      schedule.queue.add(1, photos, null)

      await tryNext()

      expect(findState(1)).toBe('published')
    })

    it('sends nothing when "Pause" is pressed while the album is read', async () => {
      duringRead(() => schedule.queueSwitch.pause('user'))

      await tryNext()

      expect(findTurn()?.outcome).toBe('closed')
      expect(server.routes).toEqual([])
    })

    it('pauses and sends nothing when another account is connected', async () => {
      await schedule.accounts.save(aPixelfedAccount({ id: '2', username: 'eve' }), 'b-token')

      await tryNext()

      expect(schedule.states.find().pausedBy).toBe('account')
      expect(server.routes).toEqual([])
    })

    it('pauses and keeps the group first when access has expired', async () => {
      const expiresAt = '2027-01-01T00:00:00.000Z'
      await schedule.accounts.save(aPixelfedAccount({ expiresAt }), 'a-token')

      await tryNext()

      expect(findTurn()?.outcome).toBe('access')
      expect(schedule.states.find().pausedBy).toBe('access')
      expect(listQueued()).toEqual([1, 2, 3])
      expect(server.routes).toEqual([])
    })

    it('sends the second when "Publish now" began the first while the album was read', async () => {
      duringRead(() => schedule.publisher.publish(1))

      await tryNext()

      expect([findState(1), findState(2)]).toEqual(['published', 'published'])
      expect(server.posts).toHaveLength(2)
    })

    it('sends the second and keeps the first while it is publishing for an earlier time', async () => {
      const scheduledFor = '2027-01-01T17:00:00.000Z'
      schedule.deliveries.begin(1, aPixelfedAccount(), aNewAttempt({ scheduledFor }))

      await tryNext()

      expect([findState(1), findState(2)]).toEqual(['publishing', 'published'])
      expect(listQueued()).toContain(1)
    })

    it('saves why a server kept the group from going', async () => {
      server.refuseNext('POST /api/v2/media', 503, 'Down for repairs')

      await tryNext()

      expect(findTurn()).toMatchObject({
        nextTryAt: NEXT_TRY_AT,
        waitsFor: 'server',
        trouble: 'Photo 1 was not sent. pixelfed.example said: Down for repairs',
      })
    })

    it('ends as refused, and lets the second leave, when both failed at one time', async () => {
      server.refuseNext('POST /api/v2/media', 503, 'Down for repairs')
      await tryNext()
      schedule.queue.arrange([2, 1, 3])
      server.refuseNext('POST /api/v1/statuses', 422, 'Invalid media')

      await tryNext()
      await schedule.runner.runDue()

      expect(findTurn()).toMatchObject({ outcome: 'refused', postId: 2 })
      expect(listQueued()).toEqual([1, 3])
    })

    it('passes on an error that is no refusal, and keeps the next try', async () => {
      database.exec(`CREATE TRIGGER no_attempt BEFORE INSERT ON attempt
        BEGIN SELECT RAISE(ABORT, 'Disk full'); END`)

      await expect(tryNext()).rejects.toThrow('Disk full')

      expect(findTurn()).toMatchObject({ nextTryAt: NEXT_TRY_AT, outcome: null })
    })
  })
})

// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const MINUTE_MS = 60_000
const UPLOAD = 'POST /api/v2/media'
const CREATE = 'POST /api/v1/statuses'

/**
 * Cullgull stops when the database takes no more changes: whatever the first side does after that
 * leaves no trace. A second side over the same database is the restart.
 */
describe('A publish cut off by a crash', () => {
  let nowMs: number
  let database: SqlDatabase
  let server: FakePixelfedServer

  const crash = () => database.exec('PRAGMA query_only = ON')
  const findPost = (side: PublishingSide) => side.deliveries.findDelivery(1)

  /** Publishes until the crash, then starts again that many minutes later. */
  async function publishAndRestart(minutesLater: number): Promise<PublishingSide> {
    const stopped = await aPublishingSide(database, server.fetchFn, () => nowMs)
    await (
      await stopped.publisher.publish(1)
    ).finished
    database.exec('PRAGMA query_only = OFF')
    expect(findPost(stopped)?.state).toBe('publishing')
    nowMs += minutesLater * MINUTE_MS
    return aPublishingSide(database, server.fetchFn, () => nowMs)
  }

  beforeEach(() => {
    nowMs = Date.parse('2027-01-02T10:00:00.000Z')
    database = aDatabaseWithTrams()
    server = aFakePixelfedServer(() => nowMs)
  })

  afterEach(() => {
    expect(server.posts.length).toBeLessThan(2)
  })

  const crashBeforeAnswer = (route: string) =>
    server.answerNext(route, () => {
      crash()
      throw new TypeError('Cullgull stopped')
    })

  /** The server makes the post, and nobody hears of it. */
  const crashAfterPostIsMade = () =>
    server.answerNext(CREATE, async (request) => {
      await server.fetchFn('https://pixelfed.example/api/v1/statuses', request.init)
      crash()
      throw new TypeError('Cullgull stopped')
    })

  it.each([
    ['its start', () => crashBeforeAnswer('GET /api/v1/accounts/verify_credentials')],
    ['an upload', () => crashBeforeAnswer(UPLOAD)],
  ])('fails after %s, and goes out once when published again', async (_, prepareCrashFn) => {
    prepareCrashFn()
    const restarted = await publishAndRestart(0)

    await restarted.checker.recover()

    expect(findPost(restarted)).toMatchObject({
      state: 'failed',
      failure: 'Pixelfed does not have this post. You can publish it again.',
    })
    await (
      await restarted.publisher.publish(1)
    ).finished
    expect(findPost(restarted)?.state).toBe('published')
    expect(server.posts).toHaveLength(1)
  })

  it('fails 11 minutes after a final request that made no post, and then goes out once', async () => {
    crashBeforeAnswer(CREATE)
    const restarted = await publishAndRestart(11)

    await restarted.checker.recover()

    expect(findPost(restarted)?.state).toBe('failed')
    await (
      await restarted.publisher.publish(1)
    ).finished
    expect(findPost(restarted)?.state).toBe('published')
    expect(server.posts).toHaveLength(1)
  })

  it('is published, with its link, when the server had made the post', async () => {
    crashAfterPostIsMade()
    const restarted = await publishAndRestart(0)
    const sentBefore = server.countRequests(CREATE)

    await restarted.checker.recover()

    expect(findPost(restarted)).toMatchObject({
      state: 'published',
      published: { link: `https://pixelfed.example/p/ada/${server.posts[0].id}` },
    })
    expect(server.countRequests(CREATE)).toBe(sentBefore)
  })

  it('stays unknown 9 minutes after the final request, and cannot be published', async () => {
    crashBeforeAnswer(CREATE)
    const restarted = await publishAndRestart(9)

    await restarted.checker.recover()

    expect(findPost(restarted)?.state).toBe('unknown')
    await expect(restarted.publisher.publish(1)).rejects.toThrow(PostingRefusal.locked())
  })

  it('stays unknown while another account is connected, and cannot be published', async () => {
    crashAfterPostIsMade()
    const restarted = await publishAndRestart(0)
    await restarted.accounts.save(aPixelfedAccount({ id: '2', username: 'eve' }), 'b-token')

    await restarted.checker.recover()

    expect(findPost(restarted)?.state).toBe('unknown')
    await expect(restarted.publisher.publish(1)).rejects.toThrow(PostingRefusal.locked())
    expect(server.posts).toHaveLength(1)
  })
})

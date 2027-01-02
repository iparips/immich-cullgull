// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { Delivery } from '../../../deliveries/models/delivery'
import { PixelfedRequestSender, RecentPostReader, UploadChecker } from '../../../pixelfed'
import { PixelfedSession } from '../../../pixelfed/models/pixelfed-session'
import { aDelivery, anAttempt, anUpload } from '../../../testUtils/a-delivery'
import {
  aFakePixelfedServer,
  type FakePixelfedServer,
} from '../../../testUtils/fake-pixelfed-server'
import { LostPostFinder } from '../lost-post-finder'

const MINUTE_MS = 60_000
const DAY_MS = 24 * 60 * MINUTE_MS
const LIST = 'GET /api/v1/accounts/1/statuses'
const CHECK_UPLOAD = 'GET /api/v1/media/5'
const session = new PixelfedSession('https://pixelfed.example', 'a-token')
const unsure = (reason: string, checkAfter: string | null = null, cause: string | null = null) => ({
  kind: 'unsure',
  doubt: { reason, checkAfter },
  cause,
})

/** The post was started, its photo uploaded as media 5, and its final request sent at START_MS. */
describe('LostPostFinder', () => {
  const START_MS = Date.parse('2027-01-02T10:00:30.000Z')
  const startedAt = new Date(START_MS).toISOString()
  const attempt = anAttempt({
    startedAt,
    createSentAt: startedAt,
    uploads: [anUpload({ mediaId: '5', uploadedAt: startedAt })],
  })
  let nowMs: number
  let server: FakePixelfedServer

  beforeEach(() => {
    nowMs = START_MS
    server = aFakePixelfedServer(() => nowMs)
    server.addUpload('5')
    nowMs = START_MS + 11 * MINUTE_MS
  })

  const find = (delivery: Delivery = aDelivery({ attempts: [attempt] })) => {
    const sender = new PixelfedRequestSender(server.fetchFn)
    const readers = [new RecentPostReader(sender), new UploadChecker(sender)] as const
    return new LostPostFinder(...readers, () => nowMs).find(delivery, session)
  }

  it('finds the post of the first of two attempts', async () => {
    const { id } = server.addPost(START_MS, ['5'])
    const second = anAttempt({ id: 2, uploads: [anUpload({ mediaId: '6' })] })

    const outcome = await find(aDelivery({ attempts: [attempt, second] }))

    expect(outcome).toMatchObject({ kind: 'found', post: { id, mediaIds: ['5'] } })
  })

  it('finds the post on the second page', async () => {
    const { id } = server.addPost(START_MS, ['5'])
    Array.from({ length: 40 }, () => server.addPost(START_MS))

    expect(await find()).toMatchObject({ kind: 'found', post: { id } })
  })

  it('reads no further than a post a day older than the first attempt', async () => {
    Array.from({ length: 60 }, () => server.addPost(START_MS - DAY_MS - 1))

    expect(await find()).toEqual({ kind: 'absent' })
    expect(server.countRequests(LIST)).toBe(1)
  })

  it('reads on past posts from less than a day before, for a server whose clock is behind', async () => {
    const hourBehindMs = START_MS - 60 * MINUTE_MS
    const { id } = server.addPost(hourBehindMs, ['5'])
    Array.from({ length: 40 }, () => server.addPost(hourBehindMs))

    expect(await find()).toMatchObject({ kind: 'found', post: { id } })
  })

  it('is unsure after 25 pages without an end', async () => {
    Array.from({ length: 25 * 40 }, () => server.addPost(START_MS))

    expect(await find()).toEqual(
      unsure('Could not check. More than 1,000 newer posts would have to be read.'),
    )
    expect(server.countRequests(LIST)).toBe(25)
  })

  it('reads on past a post whose time cannot be read', async () => {
    server.answerNext(LIST, () => Response.json([{ id: '900', media_attachments: [] }]))
    const { id } = server.addPost(START_MS, ['5'])

    expect(await find()).toMatchObject({ kind: 'found', post: { id } })
  })

  it('is unsure when a page holds a post it cannot read', async () => {
    server.answerNext(LIST, () => Response.json([{ id: '900' }]))

    expect(await find()).toEqual(
      unsure(
        'Could not check. pixelfed.example did not answer as a Pixelfed server does.',
        null,
        'status 200',
      ),
    )
  })

  it('is unsure, until the next whole minute, 9 minutes after the final request', async () => {
    nowMs = START_MS + 9 * MINUTE_MS

    expect(await find()).toEqual(
      unsure('Pixelfed may still be making it.', '2027-01-02T10:11:00.000Z'),
    )
  })

  it('counts the ten minutes to the start of the look, not to its end', async () => {
    nowMs = START_MS + 9 * MINUTE_MS
    server.answerNext(LIST, () => {
      nowMs += 2 * MINUTE_MS
      return Response.json([])
    })

    expect(await find()).toMatchObject({ kind: 'unsure' })
  })

  it('is absent when the upload is unused', async () => {
    expect(await find()).toEqual({ kind: 'absent' })
    expect(server.countRequests(CHECK_UPLOAD)).toBe(1)
  })

  it('is unsure when the upload is taken but no post shows', async () => {
    server.uploads.clear()

    expect(await find()).toEqual(
      unsure('Pixelfed has used the photos, but shows no post yet. Check again later.'),
    )
  })

  it('is absent, without asking for the upload, once that is 2 hours old', async () => {
    nowMs = START_MS + 120 * MINUTE_MS

    expect(await find()).toEqual({ kind: 'absent' })
    expect(server.countRequests(CHECK_UPLOAD)).toBe(0)
  })

  it('is absent at once, without asking for an upload, when no final request was sent', async () => {
    nowMs = START_MS
    const delivery = aDelivery({ attempts: [{ ...attempt, createSentAt: null }] })

    expect(await find(delivery)).toEqual({ kind: 'absent' })
    expect(server.countRequests(CHECK_UPLOAD)).toBe(0)
  })

  it.each([LIST, CHECK_UPLOAD])('is unsure, with the status, when %s fails', async (route) => {
    server.refuseNext(route, 503, 'Words of the server')

    expect(await find()).toEqual(
      unsure('Could not check. pixelfed.example answered 503.', null, 'status 503'),
    )
  })

  it('asks to connect the account again on 401', async () => {
    server.refuseNext(LIST, 401, 'Unauthenticated')

    expect(await find()).toEqual(
      unsure('Connect @ada on pixelfed.example again, then check again.', null, 'status 401'),
    )
  })

  it('is unsure on an error that is not from Pixelfed', async () => {
    const delivery = aDelivery({ attempts: [{ ...attempt, uploads: [] }] })

    expect(await find(delivery)).toEqual(
      unsure('Could not check. The server log names the error.', null, 'TypeError'),
    )
  })
})

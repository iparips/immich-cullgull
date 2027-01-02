// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import type { SqlDatabase } from '../../store'
import { aNewAttempt, aNewUpload } from '../../testUtils/a-delivery'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const VERIFY = 'GET /api/v1/accounts/verify_credentials'
const UPLOAD = 'POST /api/v2/media'
const CREATE = 'POST /api/v1/statuses'
const LIST = 'GET /api/v1/accounts/1/statuses'

/** Each attempt is run through PostPublisher, as the schedule will. */
describe('AttemptRunner', () => {
  let database: SqlDatabase
  let server: FakePixelfedServer
  let side: PublishingSide

  beforeEach(async () => {
    database = aDatabaseWithTrams()
    server = aFakePixelfedServer()
    side = await aPublishingSide(database, server.fetchFn)
  })

  const findPost = () => side.deliveries.findDelivery(1)
  const publish = async () => (await side.publisher.publish(1)).finished
  const stopSaving = () => database.exec('PRAGMA query_only = ON')
  /** Answers each request as ever, once the test has looked at the saved state. */
  const atEachRequest = async (lookFn: (route: string) => void) => {
    const fetchFn: typeof server.fetchFn = (url, init) => {
      lookFn(`${init.method} ${new URL(url).pathname}`)
      return server.fetchFn(url, init)
    }
    side = await aPublishingSide(database, fetchFn)
  }

  describe('when every request succeeds', () => {
    it('uploads the photos in order, makes one post of them, and saves its link', async () => {
      await publish()

      expect(server.routes).toEqual([VERIFY, UPLOAD, UPLOAD, CREATE])
      expect(
        [...server.uploads.values()].map(({ fileName, altText }) => [fileName, altText]),
      ).toEqual([
        ['photo-1.jpg', null],
        ['photo-2.jpg', 'A yellow tram'],
      ])
      const [post] = server.posts
      expect([post.caption, post.mediaIds]).toEqual(['Trams at night', [...server.uploads.keys()]])
      expect(findPost()).toMatchObject({
        state: 'published',
        published: { link: `https://pixelfed.example/p/ada/${post.id}` },
      })
    })

    it('has saved each upload before the next request leaves', async () => {
      const counts: unknown[] = []
      await atEachRequest((route) =>
        counts.push([route, findPost()?.attempts[0].uploads.length, findPost()?.state]),
      )

      await publish()

      expect(counts).toEqual([
        [VERIFY, 0, 'publishing'],
        [UPLOAD, 0, 'publishing'],
        [UPLOAD, 1, 'publishing'],
        [CREATE, 2, 'publishing'],
      ])
    })

    it('has saved that the final request is sent before it leaves', async () => {
      const sent: unknown[] = []
      await atEachRequest((route) => {
        const isSaved = findPost()?.attempts[0].createSentAt !== null
        if (isSaved) sent.push(route)
      })

      await publish()

      expect(sent).toEqual([CREATE])
    })

    it('keeps which photos were edited', async () => {
      await publish()

      const uploads = findPost()?.attempts[0].uploads
      expect(uploads?.map(({ assetId, isEdited }) => [assetId, isEdited])).toEqual([
        ['a', false],
        ['b', true],
      ])
    })
  })

  describe('when something goes wrong before the final request', () => {
    it('fails with the message of Immich, and asks Pixelfed for nothing', async () => {
      side.prepareFn.mockRejectedValue(new ImmichError('Could not reach Immich.', null))

      await publish()

      expect(server.routes).toEqual([])
      expect(findPost()).toMatchObject({
        state: 'failed',
        failure: 'Could not reach Immich.',
        fault: 'server',
      })
      expect(side.logger.error).toHaveBeenCalledWith(
        'Publish failed: post 1, at prepare, no answer',
      )
    })

    it('fails before any upload when the token is for another account', async () => {
      server.answerNext(VERIFY, () => Response.json({ id: '2', username: 'eve' }))

      await publish()

      expect(server.routes).toEqual([VERIFY])
      expect(findPost()).toMatchObject({
        failure: 'pixelfed.example says this access is for another account. Connect yours again.',
        fault: 'access',
      })
    })

    it('fails before any upload when the token is refused', async () => {
      server.refuseNext(VERIFY, 401, 'Unauthenticated.')

      await publish()

      expect(server.routes).toEqual([VERIFY])
      expect(findPost()?.failure).toBe('pixelfed.example said: Unauthenticated.')
    })

    it('fails, naming the photo, and makes no post when the second upload is refused', async () => {
      server.answerNext(UPLOAD, () => {
        server.refuseNext(UPLOAD, 422, 'Storage is full.')
        return Response.json({ id: '5' })
      })

      await publish()

      expect(server.posts).toEqual([])
      expect(findPost()).toMatchObject({
        state: 'failed',
        failure: 'Photo 2 was not sent. pixelfed.example said: Storage is full.',
        fault: 'group',
      })
    })

    it('never sends the final request when it cannot save that it is about to', async () => {
      let uploads = 0
      await atEachRequest((route) => {
        uploads += route === UPLOAD ? 1 : 0
      })
      database.exec(`CREATE TRIGGER no_send BEFORE UPDATE OF create_sent_at ON attempt
        BEGIN SELECT RAISE(ABORT, 'Disk full'); END`)

      await publish()

      expect([uploads, server.countRequests(CREATE)]).toEqual([2, 0])
      expect(findPost()).toMatchObject({
        state: 'failed',
        failure: 'Something went wrong. The server log names the error.',
      })
    })

    it('leaves the post publishing when even the failure cannot be saved', async () => {
      side.prepareFn.mockImplementation(() => {
        stopSaving()
        return Promise.reject(new ImmichError('Could not reach Immich.', null))
      })

      await publish()

      expect(findPost()?.state).toBe('publishing')
      expect(side.logger.error).toHaveBeenLastCalledWith('Post unknown: post 1, Error')
    })
  })

  describe('when the final request goes wrong', () => {
    it("fails with the server's message when it is refused", async () => {
      server.refuseNext(CREATE, 422, 'Daily limit reached.')

      await publish()

      expect(findPost()).toMatchObject({
        state: 'failed',
        failure: 'pixelfed.example said: Daily limit reached.',
      })
      expect(side.logger.error).toHaveBeenCalledWith(
        'Publish failed: post 1, at create, status 422',
      )
    })

    it('is unknown, saying so, until the look at once after it', async () => {
      const doubts: unknown[] = []
      await atEachRequest((route) => {
        if (route === LIST) doubts.push(findPost()?.state, findPost()?.doubt?.reason)
      })
      server.loseNextAnswer(CREATE)

      await publish()

      expect(doubts).toEqual(['unknown', 'pixelfed.example did not say whether it made the post.'])
    })

    it('is unknown when the answer cannot be saved', async () => {
      const doubts: unknown[] = []
      await atEachRequest((route) => {
        if (route !== LIST) return
        doubts.push(findPost()?.state, findPost()?.doubt?.reason)
      })
      database.exec(`CREATE TRIGGER no_link BEFORE UPDATE OF link ON delivery
        BEGIN SELECT RAISE(ABORT, 'Disk full'); END`)

      await publish()

      expect(doubts).toEqual(['unknown', 'Cullgull could not save the answer.'])
    })
  })

  it('is published under the earlier attempt whose media the post holds', async () => {
    const attemptId = side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt()).attempts[0].id
    side.deliveries.saveUpload(attemptId, aNewUpload({ mediaId: '5' }))
    side.deliveries.markFailed(1, attemptId, 'No')
    server.answerNext(CREATE, () => Response.json({ id: '77', media_attachments: [{ id: '5' }] }))

    await publish()

    expect(findPost()?.published?.attemptId).toBe(attemptId)
  })
})

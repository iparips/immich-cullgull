// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { BadRequest, RequestGuard, StaticFiles } from '../../../shared/server'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedError } from '../../pixelfed'
import { PostingServer } from '../posting-server'
import { PostingRouter } from '../controllers/posting-router'

const host = 'posts.test'

describe('PostingServer', () => {
  describe('handle', () => {
    const answerFn = vi.fn<() => Promise<Response>>()
    const router = new PostingRouter([{ method: 'GET', path: /^\/pixelfed\/callback$/, answerFn }])
    const files = new StaticFiles('/nowhere')
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const server = new PostingServer(
      new RequestGuard([host], 'the Posts page'),
      router,
      files,
      logger,
    )
    const send = (path: string, hostSent = host) =>
      server.handle(new Request(`http://${host}${path}`, { headers: { host: hostSent } }))

    beforeEach(() => {
      vi.clearAllMocks()
      vi.spyOn(files, 'read').mockResolvedValue(null)
    })

    it("answers 403 and logs the refusal when Host is the culling page's", async () => {
      const response = await send('/', 'cullgull.localhost')

      expect(logger.warn).toHaveBeenCalledWith('Refused: GET /, status 403')
      expect(response.status).toBe(403)
      expect(await response.json()).toEqual({ message: 'This address is not the Posts page.' })
    })

    it("serves the page's file when no route matches", async () => {
      const file = new Response('start()')
      vi.mocked(files.read).mockResolvedValue(file)

      const response = await send('/main.js')

      expect(files.read).toHaveBeenCalledWith('/main.js')
      expect(response).toBe(file)
    })

    it('answers 404 when no route matches and there is no file', async () => {
      expect((await send('/main.js')).status).toBe(404)
    })

    it.each([
      [400, new BadRequest('The request names no server.')],
      [409, new PostingRefusal('pixelfed.example refused Cullgull as an app. It said: No')],
    ])('answers %i with the message, and logs the status alone', async (status, error) => {
      answerFn.mockRejectedValue(error)

      const response = await send('/pixelfed/callback')

      expect(logger.warn.mock.calls).toEqual([
        [`Refused: GET /pixelfed/callback, status ${status}`],
      ])
      expect(response.status).toBe(status)
      expect(await response.json()).toEqual({ message: error.message })
    })

    it.each([
      ['Immich', new ImmichError('Immich answered 500', 500)],
      ['Pixelfed', new PixelfedError('pixelfed.example answered 500.', 500)],
    ])(
      'answers 502 with the message, and logs the status alone, when %s fails',
      async (system, error) => {
        answerFn.mockRejectedValue(error)

        const response = await send('/pixelfed/callback')

        expect(logger.error.mock.calls).toEqual([
          [`${system} call failed: GET /pixelfed/callback, status 500`],
        ])
        expect(response.status).toBe(502)
        expect(await response.json()).toEqual({ message: error.message })
      },
    )

    it('logs no error when the browser no longer waits for a picture', async () => {
      answerFn.mockRejectedValue(new DOMException('Aborted', 'AbortError'))
      const init = { headers: { host }, signal: AbortSignal.abort() }

      await server.handle(new Request(`http://${host}/pixelfed/callback`, init))

      expect(answerFn).toHaveBeenCalled()
      expect(logger.error).not.toHaveBeenCalled()
    })

    it.each([
      ['TypeError', new TypeError('a detail')],
      ['string', 'a detail'],
    ])('answers 500 with a general message, and logs only %s', async (name, thrown) => {
      answerFn.mockRejectedValue(thrown)

      const response = await send('/pixelfed/callback')

      expect(logger.error.mock.calls).toEqual([
        [`Unexpected error: GET /pixelfed/callback, ${name}`],
      ])
      expect(response.status).toBe(500)
      expect(await response.json()).toEqual({
        message: 'Something went wrong. The server log names the error.',
      })
    })

    it('logs the path without its query, which can hold a sign-in code', async () => {
      answerFn.mockRejectedValue(new PostingRefusal('No'))

      await send('/pixelfed/callback?code=a-code')

      expect(logger.warn).toHaveBeenCalledWith('Refused: GET /pixelfed/callback, status 409')
    })
  })
})

// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { MistralError } from '../../../shared/mistral'
import type { ApiRouter } from '../controllers/api-router'
import { PageServer } from '../page-server'
import { PageFileReader } from '../page-file-reader'
import { RequestGuard, StaticFiles } from '../../../shared/server'
import { MoveRefusal } from '../moves/move-refusal'

describe('PageServer', () => {
  describe('handle', () => {
    const router = { handle: vi.fn<ApiRouter['handle']>() }
    const files = new StaticFiles('/nowhere')
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const server = new PageServer(
      new RequestGuard(['localhost:2285'], 'the culling page'),
      router as unknown as ApiRouter,
      new PageFileReader(files),
      logger,
    )
    const send = (path: string, init: RequestInit = {}, host = 'localhost:2285') =>
      server.handle(
        new Request(`http://localhost:2285${path}`, {
          ...init,
          headers: { host, origin: 'http://localhost:2285' },
        }),
      )

    beforeEach(() => {
      vi.clearAllMocks()
      router.handle.mockReset().mockResolvedValue(null)
      vi.spyOn(files, 'read').mockResolvedValue(null)
    })

    it('answers 403 and calls no route when the guard refuses', async () => {
      const response = await send('/api/albums', {}, 'evil.test')

      expect(router.handle).not.toHaveBeenCalled()
      expect(logger.warn).toHaveBeenCalledWith(
        'Refused: GET /api/albums, This address is not the culling page.',
      )
      expect(response.status).toBe(403)
    })

    it("returns the route's answer when one matches", async () => {
      const answer = Response.json([])
      router.handle.mockResolvedValue(answer)

      expect(await send('/api/albums')).toBe(answer)
    })

    it('returns the file when no route matches but a file exists', async () => {
      const file = new Response('start()')
      vi.mocked(files.read).mockResolvedValue(file)

      const response = await send('/main.js')

      expect(files.read).toHaveBeenCalledWith('/main.js')
      expect(response).toBe(file)
    })

    it('answers 404 when there is neither', async () => {
      expect((await send('/missing')).status).toBe(404)
    })

    describe('when moving photos', () => {
      const applyMarks = () => send('/api/albums/album-1/apply-marks', { method: 'POST' })

      it('answers 409 with the reason when it is refused', async () => {
        router.handle.mockRejectedValue(new MoveRefusal('Trash is off.'))

        const response = await applyMarks()

        expect(logger.warn).toHaveBeenCalledWith(
          'Refused: POST /api/albums/album-1/apply-marks, Trash is off.',
        )
        expect(response.status).toBe(409)
        expect(await response.json()).toEqual({ message: 'Trash is off.' })
      })

      it('logs the counts when every photo moved', async () => {
        const outcome = { trashedIds: ['a', 'b'], archivedIds: ['c'], keptIds: [], failure: null }
        router.handle.mockResolvedValue(Response.json(outcome))

        const response = await applyMarks()

        expect(logger.info).toHaveBeenCalledWith(
          'Moved: album album-1, trashed 2, archived 1, kept 0',
        )
        expect(await response.json()).toEqual(outcome)
      })

      it('answers 200 with the outcome and logs an error when it stops part-way', async () => {
        const outcome = {
          trashedIds: ['a'],
          archivedIds: [],
          keptIds: ['b', 'c'],
          failure: 'Immich said no',
        }
        router.handle.mockResolvedValue(Response.json(outcome))

        const response = await applyMarks()

        expect(logger.error).toHaveBeenCalledWith(
          'Move stopped: album album-1, trashed 1, archived 0, kept 2, cause: Immich said no',
        )
        expect(response.status).toBe(200)
      })

      it('logs the counts of an archive too', async () => {
        const outcome = { trashedIds: [], archivedIds: ['a'], keptIds: [], failure: null }
        router.handle.mockResolvedValue(Response.json(outcome))

        await send('/api/albums/album-1/archive', { method: 'POST' })

        expect(logger.info).toHaveBeenCalledWith(
          'Moved: album album-1, trashed 0, archived 1, kept 0',
        )
      })

      it('logs no counts when the request was malformed', async () => {
        router.handle.mockResolvedValue(Response.json({ message: 'Bad ID' }, { status: 400 }))

        expect((await applyMarks()).status).toBe(400)
        expect(logger.info).not.toHaveBeenCalled()
      })
    })

    describe('when adding photos to an album', () => {
      const outcome = {
        albumId: 'album-1',
        inAlbumIds: ['a', 'b', 'c'],
        addedCount: 2,
        alreadyInCount: 1,
        refusals: [
          { reason: 'no_permission', count: 3 },
          { reason: 'validation', count: 1 },
        ],
        rememberFailure: null,
      }

      it.each(['/api/albums/album-1/photos', '/api/albums'])(
        'logs the counts and returns the outcome from %s',
        async (path) => {
          router.handle.mockResolvedValue(Response.json(outcome))

          const response = await send(path, { method: 'POST' })

          expect(logger.info.mock.calls).toEqual([
            ['Added: album album-1, added 2, already in 1, refused 4'],
          ])
          expect(logger.warn).not.toHaveBeenCalled()
          expect(await response.json()).toEqual(outcome)
        },
      )

      it('also warns with the cause when the last album was not saved', async () => {
        const rememberFailure = 'disk full'
        router.handle.mockResolvedValue(Response.json({ ...outcome, rememberFailure }))

        await send('/api/albums', { method: 'POST' })

        expect(logger.warn.mock.calls).toEqual([['Last album not saved: disk full']])
      })

      it('logs no counts when the request was malformed', async () => {
        router.handle.mockResolvedValue(Response.json({ message: 'Bad ID' }, { status: 400 }))

        await send('/api/albums/album-1/photos', { method: 'POST' })

        expect(logger.info).not.toHaveBeenCalled()
      })

      it('logs nothing when the albums are only listed', async () => {
        router.handle.mockResolvedValue(Response.json([]))

        await send('/api/albums')

        expect(logger.info).not.toHaveBeenCalled()
      })
    })

    describe('when screenshots were read', () => {
      const pick = {
        name: 'Example Book',
        points: ['A made-up novel'],
        source: 'The Example Times',
        address: 'https://example.org/book',
        photoIds: ['a', 'b'],
      }
      const quote = {
        text: 'A made-up sentence.',
        author: 'A. Speaker',
        source: null,
        address: null,
        photoIds: ['c'],
      }
      const sound = {
        picks: [pick],
        quotes: [quote],
        nothingFoundIds: ['d'],
        unusableIds: [],
        isMerged: true,
      }
      const readWeeklyPicks = (body: object, status = 200) => {
        router.handle.mockResolvedValue(Response.json(body, { status }))
        return send('/api/weekly-picks', { method: 'POST' })
      }

      it('logs only the counts, at info, when all were usable and merged', async () => {
        const response = await readWeeklyPicks(sound)

        expect(logger.info.mock.calls).toEqual([
          ['Weekly picks read: 4 screenshots, 1 picks, 1 quotes, 1 with nothing found, 0 unusable'],
        ])
        expect(await response.json()).toEqual(sound)
      })

      it('logs a warning when an answer was unusable', async () => {
        await readWeeklyPicks({ ...sound, unusableIds: ['e'] })

        expect(logger.warn).toHaveBeenCalledWith(
          'Weekly picks read: 5 screenshots, 1 picks, 1 quotes, 1 with nothing found, 1 unusable',
        )
      })

      it('logs a warning that repeats were not merged', async () => {
        await readWeeklyPicks({ ...sound, isMerged: false })

        expect(logger.warn).toHaveBeenCalledWith(
          'Weekly picks read: 4 screenshots, 1 picks, 1 quotes, 1 with nothing found, 0 unusable, repeats not merged',
        )
      })

      it('logs no counts when the answer is an error', async () => {
        await readWeeklyPicks({ message: 'Bad ID' }, 400)

        expect(logger.info).not.toHaveBeenCalled()
        expect(logger.warn).not.toHaveBeenCalled()
      })
    })

    it('answers 502 with the message, and logs it, when Mistral fails', async () => {
      router.handle.mockRejectedValue(new MistralError('Mistral rejected the API key', 401))

      const response = await send('/api/weekly-picks', { method: 'POST' })

      expect(logger.error).toHaveBeenCalledWith(
        'Mistral call failed: POST /api/weekly-picks, status 401: Mistral rejected the API key',
      )
      expect(response.status).toBe(502)
      expect(await response.json()).toEqual({ message: 'Mistral rejected the API key' })
    })

    it('answers 502 with the message, and logs it, when Immich fails', async () => {
      router.handle.mockRejectedValue(new ImmichError('Immich rejected the API key', 401))

      const response = await send('/api/albums')

      expect(logger.error).toHaveBeenCalledWith(
        'Immich call failed: GET /api/albums, status 401: Immich rejected the API key',
      )
      expect(response.status).toBe(502)
      expect(await response.json()).toEqual({ message: 'Immich rejected the API key' })
    })

    it('logs no error when the browser aborts an image', async () => {
      router.handle.mockRejectedValue(new DOMException('Aborted', 'AbortError'))

      await send('/api/photos/1/preview', { signal: AbortSignal.abort() })

      expect(logger.error).not.toHaveBeenCalled()
    })

    it('answers 500 without the details, and logs them, on an unexpected error', async () => {
      const error = new Error('a private detail')
      router.handle.mockRejectedValue(error)

      const response = await send('/api/albums')

      expect(logger.error).toHaveBeenCalledWith('Unexpected error: GET /api/albums', error)
      expect(response.status).toBe(500)
      expect(await response.text()).not.toContain('private')
    })
  })
})

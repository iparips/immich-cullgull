// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../immich'
import type { ApiRoutes } from '../routes/api-routes'
import { PageServer } from '../page-server'
import { RequestGuard } from '../request-guard'
import { StaticFiles } from '../static-files'
import { MoveRefusal } from '../moves/move-refusal'

describe('PageServer', () => {
  describe('handle', () => {
    const routes = { handle: vi.fn<ApiRoutes['handle']>() }
    const files = new StaticFiles('/nowhere')
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const server = new PageServer(
      new RequestGuard(2285),
      routes as unknown as ApiRoutes,
      files,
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
      routes.handle.mockReset().mockResolvedValue(null)
      vi.spyOn(files, 'read').mockResolvedValue(null)
    })

    it('answers 403 and calls no route when the guard refuses', async () => {
      const response = await send('/api/albums', {}, 'evil.test')

      expect(routes.handle).not.toHaveBeenCalled()
      expect(logger.warn).toHaveBeenCalledWith(
        'Refused: GET /api/albums, This address is not the culling page.',
      )
      expect(response.status).toBe(403)
    })

    it("returns the route's answer when one matches", async () => {
      const answer = Response.json([])
      routes.handle.mockResolvedValue(answer)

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

    describe('when trashing', () => {
      const trash = () => send('/api/albums/album-1/trash', { method: 'POST' })

      it('answers 409 with the reason when it is refused', async () => {
        routes.handle.mockRejectedValue(new MoveRefusal('Trash is off.'))

        const response = await trash()

        expect(logger.warn).toHaveBeenCalledWith(
          'Refused: POST /api/albums/album-1/trash, Trash is off.',
        )
        expect(response.status).toBe(409)
        expect(await response.json()).toEqual({ message: 'Trash is off.' })
      })

      it('logs the counts when every photo moved', async () => {
        const outcome = { movedIds: ['a', 'b'], keptIds: [], failure: null }
        routes.handle.mockResolvedValue(Response.json(outcome))

        const response = await trash()

        expect(logger.info).toHaveBeenCalledWith('Trashed: album album-1, moved 2, kept 0')
        expect(await response.json()).toEqual(outcome)
      })

      it('answers 200 with the outcome and logs an error when it stops part-way', async () => {
        const outcome = { movedIds: ['a'], keptIds: ['b', 'c'], failure: 'Immich said no' }
        routes.handle.mockResolvedValue(Response.json(outcome))

        const response = await trash()

        expect(logger.error).toHaveBeenCalledWith(
          'Trash stopped: album album-1, moved 1, kept 2, cause: Immich said no',
        )
        expect(response.status).toBe(200)
      })

      it('logs the counts of a delete of the culled too', async () => {
        const outcome = { movedIds: ['a'], keptIds: [], failure: null }
        routes.handle.mockResolvedValue(Response.json(outcome))

        await send('/api/albums/album-1/trash-culled', { method: 'POST' })

        expect(logger.info).toHaveBeenCalledWith('Trashed: album album-1, moved 1, kept 0')
      })

      it('logs no counts when the request was malformed', async () => {
        routes.handle.mockResolvedValue(Response.json({ message: 'Bad ID' }, { status: 400 }))

        expect((await trash()).status).toBe(400)
        expect(logger.info).not.toHaveBeenCalled()
      })
    })

    it('answers 502 with the message, and logs it, when Immich fails', async () => {
      routes.handle.mockRejectedValue(new ImmichError('Immich rejected the API key', 401))

      const response = await send('/api/albums')

      expect(logger.error).toHaveBeenCalledWith(
        'Immich call failed: GET /api/albums, status 401: Immich rejected the API key',
      )
      expect(response.status).toBe(502)
      expect(await response.json()).toEqual({ message: 'Immich rejected the API key' })
    })

    it('logs no error when the browser aborts an image', async () => {
      routes.handle.mockRejectedValue(new DOMException('Aborted', 'AbortError'))

      await send('/api/photos/1/preview', { signal: AbortSignal.abort() })

      expect(logger.error).not.toHaveBeenCalled()
    })

    it('answers 500 without the details, and logs them, on an unexpected error', async () => {
      const error = new Error('a private detail')
      routes.handle.mockRejectedValue(error)

      const response = await send('/api/albums')

      expect(logger.error).toHaveBeenCalledWith('Unexpected error: GET /api/albums', error)
      expect(response.status).toBe(500)
      expect(await response.text()).not.toContain('private')
    })
  })
})

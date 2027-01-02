// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { CropRefusal } from '../crops/crop-refusal'
import { PageServer } from '../page-server'
import type { ApiRouter } from '../controllers/api-router'
import { PageFileReader } from '../page-file-reader'
import { RequestGuard, StaticFiles } from '../../../shared/server'

const SAVED = {
  photo: aPhoto({ id: 'photo-1' }),
  undo: { kind: 'edit', edits: [] },
  failure: null,
}

describe('PageServer', () => {
  describe('handle, for crops', () => {
    const router = { handle: vi.fn<ApiRouter['handle']>() }
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const server = new PageServer(
      new RequestGuard(['localhost:2285'], 'the culling page'),
      router as unknown as ApiRouter,
      new PageFileReader(new StaticFiles('/nowhere')),
      logger,
    )
    const send = (method: string, path: string) => {
      const headers = { host: 'localhost:2285', origin: 'http://localhost:2285' }
      return server.handle(new Request(`http://localhost:2285${path}`, { method, headers }))
    }

    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('answers 409 with the reason, and logs a warning, for a refused crop', async () => {
      router.handle.mockRejectedValue(new CropRefusal('It has no size.'))

      const response = await send('POST', '/api/crops/photo-1')

      expect(response.status).toBe(409)
      expect(await response.json()).toEqual({ message: 'It has no size.' })
      expect(logger.warn.mock.calls).toEqual([
        ['Refused: POST /api/crops/photo-1, It has no size.'],
      ])
    })

    it.each([
      ['', null, 'info: Cropped: photo photo-1, now photo-1'],
      ['', 'Not yet', 'warn: Crop not redrawn yet: photo photo-1'],
      ['/undo', null, 'info: Crop undone: photo photo-1, now photo-1'],
      ['/undo', 'Not yet', 'warn: Crop undone: photo photo-1, now photo-1, cause: Not yet'],
    ])('logs a crop answered at "%s" with the failure %j', async (path, failure, line) => {
      router.handle.mockResolvedValue(Response.json({ ...SAVED, failure }))

      const response = await send('POST', `/api/crops/photo-1${path}`)

      const lines = [
        ...logger.info.mock.calls.map(([text]) => `info: ${text}`),
        ...logger.warn.mock.calls.map(([text]) => `warn: ${text}`),
      ]
      expect(lines).toEqual([line])
      expect(await response.json()).toEqual({ ...SAVED, failure })
    })

    it('logs an error for a crop that is only half saved', async () => {
      const photo = aPhoto({ id: 'photo-2' })
      const undo = { kind: 'replacement', original: {} }
      router.handle.mockResolvedValue(Response.json({ photo, undo, failure: 'No tags.' }))

      await send('POST', '/api/crops/photo-1')

      expect(logger.error.mock.calls).toEqual([
        ['Crop half saved: photo photo-1, now photo-2, cause: No tags.'],
      ])
      expect(logger.warn).not.toHaveBeenCalled()
    })

    it('logs nothing for reading how a crop starts', async () => {
      router.handle.mockResolvedValue(Response.json({}))

      await send('GET', '/api/crops/photo-1')

      expect(logger.info).not.toHaveBeenCalled()
      expect(logger.warn).not.toHaveBeenCalled()
    })
  })
})

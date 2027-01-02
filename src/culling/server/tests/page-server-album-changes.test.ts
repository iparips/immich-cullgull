// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PageServer } from '../page-server'
import type { ApiRouter } from '../controllers/api-router'
import { PageFileReader } from '../page-file-reader'
import { RequestGuard, StaticFiles } from '../../../shared/server'

const OUTCOME = {
  albumId: 'album-1',
  changedIds: ['a', 'b'],
  unchangedIds: ['c'],
  refusals: [
    { reason: 'no_permission', count: 3 },
    { reason: null, count: 1 },
  ],
  failure: null,
}

describe('PageServer', () => {
  describe('handle', () => {
    const router = { handle: vi.fn<ApiRouter['handle']>() }
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const server = new PageServer(
      new RequestGuard(['localhost:2285'], 'the culling page'),
      router as unknown as ApiRouter,
      new PageFileReader(new StaticFiles('/nowhere')),
      logger,
    )
    const send = (path: string, answer: Response) => {
      router.handle.mockResolvedValue(answer)
      const headers = { host: 'localhost:2285', origin: 'http://localhost:2285' }
      const url = `http://localhost:2285/api/albums/album-1/${path}`
      return server.handle(new Request(url, { method: 'POST', headers }))
    }

    beforeEach(() => {
      vi.clearAllMocks()
    })

    it.each([
      ['remove-photos', 'Taken out: album album-1, removed 2, already out 1, refused 4'],
      ['put-back-photos', 'Put back: album album-1, added 2, already in 1, refused 4'],
    ])('logs the counts and returns the outcome from %s', async (path, line) => {
      const response = await send(path, Response.json(OUTCOME))

      expect(logger.info.mock.calls).toEqual([[line]])
      expect(await response.json()).toEqual(OUTCOME)
    })

    it.each([
      ['remove-photos', 'Removal refused: album album-1, cause: Immich said no'],
      ['put-back-photos', 'Put-back refused: album album-1, cause: Immich said no'],
    ])('logs an error and no counts when Immich refuses all of %s', async (path, line) => {
      await send(path, Response.json({ ...OUTCOME, failure: 'Immich said no' }))

      expect(logger.error.mock.calls).toEqual([[line]])
      expect(logger.info).not.toHaveBeenCalled()
    })

    it('logs no counts when the request was malformed', async () => {
      await send('remove-photos', Response.json({ message: 'Bad ID' }, { status: 400 }))

      expect(logger.info).not.toHaveBeenCalled()
    })
  })
})

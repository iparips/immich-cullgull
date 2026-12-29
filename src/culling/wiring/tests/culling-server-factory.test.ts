// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Hosting } from '../../../shared/server'
import { ServerConfig } from '../../server'
import { CullingServerFactory } from '../culling-server-factory'

describe('CullingServerFactory', () => {
  describe('build', () => {
    const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    const env = {
      IMMICH_SERVER_URL: 'http://immich.test',
      IMMICH_API_KEY: 'key',
      CULLGULL_IN_CONTAINER: '1',
    }
    const fetchFn = vi.fn()
    const buildServer = () =>
      CullingServerFactory.build(
        ServerConfig.buildFromEnv(env),
        Hosting.buildFromEnv(env),
        '/nowhere',
        logger,
      )

    beforeEach(() => {
      vi.stubGlobal('fetch', fetchFn)
    })

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it("answers with Immich's albums when the request names the culling page's host", async () => {
      const createdAt = '2026-05-01T10:00:00.000Z'
      const album = { id: 'album-1', albumName: 'Beach Holiday', assetCount: 3, createdAt }
      fetchFn.mockImplementation(() => Promise.resolve(Response.json([album])))
      const headers = { host: 'cullgull.localhost' }

      const response = await buildServer().handle(
        new Request('http://cullgull.localhost/api/albums', { headers }),
      )

      expect(await response.json()).toEqual([
        { id: 'album-1', name: 'Beach Holiday', photoCount: 3, createdAt },
      ])
    })

    it("answers 403 when the request names the Posts page's host", async () => {
      const headers = { host: 'posts.cullgull.localhost' }

      const response = await buildServer().handle(
        new Request('http://posts.cullgull.localhost/', { headers }),
      )

      expect(response.status).toBe(403)
    })
  })
})

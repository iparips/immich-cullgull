// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { PostingConfig } from '../../server'
import { openEmptyDatabase } from '../../testUtils/open-test-database'
import { PostingServerFactory } from '../posting-server-factory'

describe('PostingServerFactory', () => {
  describe('build', () => {
    const fetchFn = vi.fn<FetchFn>()
    const read = async (path: string): Promise<unknown> => {
      const server = PostingServerFactory.build({
        config: new PostingConfig('http://immich.test', 'a-key', 'posts.test'),
        database: openEmptyDatabase(),
        repoRoot: '/nowhere',
        fetchFn,
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
      })
      const request = new Request(`http://posts.test${path}`, { headers: { host: 'posts.test' } })
      return (await server.handle(request)).json()
    }

    it('creates the tables and answers with no account when the database is empty', async () => {
      expect(await read('/api/connection')).toEqual({ account: null, signInFailure: null })
    })

    it('answers with no album and no groups when the database is empty', async () => {
      expect(await read('/api/posts')).toMatchObject({ album: null, groups: [] })
    })

    it('asks the Immich of its config for the albums, with its key', async () => {
      fetchFn.mockResolvedValue(Response.json([]))

      const albums = await read('/api/albums')

      expect(fetchFn).toHaveBeenCalledWith(
        'http://immich.test/api/albums',
        expect.objectContaining({ headers: expect.objectContaining({ 'x-api-key': 'a-key' }) }),
      )
      expect(albums).toEqual([])
    })
  })
})

// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { PostingConfig } from '../../server'
import { openEmptyDatabase } from '../../testUtils/open-test-database'
import { PostingServerFactory } from '../posting-server-factory'

describe('PostingServerFactory', () => {
  describe('build', () => {
    it('creates the tables and answers with no account when the database is empty', async () => {
      const server = PostingServerFactory.build({
        config: new PostingConfig('http://immich.test', 'a-key', 'posts.test'),
        database: openEmptyDatabase(),
        repoRoot: '/nowhere',
        fetchFn: vi.fn(),
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
      })

      const response = await server.handle(
        new Request('http://posts.test/api/connection', { headers: { host: 'posts.test' } }),
      )

      expect(await response.json()).toEqual({ account: null, signInFailure: null })
    })
  })
})

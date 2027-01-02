// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { AccountRepository } from '../../accounts'
import { PixelfedError, TrendingTagReader } from '../../pixelfed'
import { PixelfedSession } from '../../pixelfed/models/pixelfed-session'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { TrendingTagFinder } from '../trending-tag-finder'

describe('TrendingTagFinder', () => {
  describe('findTags', () => {
    const build = (session: PixelfedSession | null) => {
      const { sender, sendJson } = aFakePixelfed()
      const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
      const openSession = vi.fn<AccountRepository['openSession']>().mockResolvedValue(session)
      const accounts = { openSession } as unknown as AccountRepository
      const finder = new TrendingTagFinder(accounts, new TrendingTagReader(sender), logger)
      return { finder, sendJson, logger }
    }
    const session = new PixelfedSession('https://pixelfed.example', 'a-token')

    it('gives the tags of the connected server, and logs them', async () => {
      const { finder, sendJson, logger } = build(session)
      sendJson.mockResolvedValue([{ hashtag: 'night' }, { hashtag: 'sea' }])

      expect(await finder.findTags()).toEqual(['night', 'sea'])

      expect(logger.info.mock.calls).toEqual([['Trending tags read: night, sea']])
    })

    it('gives none, and asks nothing, without access', async () => {
      const { finder, sendJson, logger } = build(null)

      expect(await finder.findTags()).toEqual([])

      expect(sendJson).not.toHaveBeenCalled()
      expect(logger.warn.mock.calls).toEqual([['Trending tags not read: no access']])
    })

    it('gives none, and logs the name and status alone, when the server refuses', async () => {
      const { finder, sendJson, logger } = build(session)
      sendJson.mockRejectedValue(new PixelfedError('Secret words', 403))

      expect(await finder.findTags()).toEqual([])

      expect(logger.warn.mock.calls).toEqual([
        ['Trending tags not read: PixelfedError, status 403'],
      ])
    })
  })
})

// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import { TrendingTagReader } from '../trending-tag-reader'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')

describe('TrendingTagReader', () => {
  describe('readTags', () => {
    it('gives each hashtag in order, and leaves out an entry without one', async () => {
      const { sender, sendJson } = aFakePixelfed()
      sendJson.mockResolvedValue([{ hashtag: 'night', total: 9 }, { total: 3 }, { hashtag: 'sea' }])

      const tags = await new TrendingTagReader(sender).readTags(session)

      expect(sendJson).toHaveBeenCalledWith(session, {
        method: 'GET',
        path: '/api/v1.1/discover/posts/hashtags',
      })
      expect(tags).toEqual(['night', 'sea'])
    })

    it('throws when the answer is no list', async () => {
      const { sender, sendJson } = aFakePixelfed()
      sendJson.mockResolvedValue({})

      await expect(new TrendingTagReader(sender).readTags(session)).rejects.toThrow(PixelfedError)
    })
  })
})

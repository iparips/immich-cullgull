// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../../testUtils/fake-pixelfed'
import { PixelfedSession } from '../../models/pixelfed-session'
import { PixelfedError } from '../../pixelfed-error'
import { RecentPostReader } from '../recent-post-reader'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')

describe('RecentPostReader', () => {
  describe('readPage', () => {
    const { sender, sendJson } = aFakePixelfed()
    const reader = new RecentPostReader(sender)

    beforeEach(() => {
      sendJson.mockReset().mockResolvedValue([])
    })

    it('asks for the newest 40 of the account', async () => {
      const posts = await reader.readPage(session, '1', null)

      expect(sendJson).toHaveBeenCalledExactlyOnceWith(session, {
        method: 'GET',
        path: '/api/v1/accounts/1/statuses?limit=40',
      })
      expect(posts).toEqual([])
    })

    it('asks for those before a post when given one', async () => {
      await reader.readPage(session, '1', '77')

      expect(sendJson).toHaveBeenCalledExactlyOnceWith(session, {
        method: 'GET',
        path: '/api/v1/accounts/1/statuses?limit=40&max_id=77',
      })
    })

    it.each([[{}], [null]])('throws when the answer is no list: %j', async (answer) => {
      sendJson.mockResolvedValue(answer)

      await expect(reader.readPage(session, '1', null)).rejects.toThrow(PixelfedError)
    })

    it.each([{ media_attachments: [] }, { id: '77', media_attachments: [{}] }])(
      'throws when a post or a photo in it has no ID: %j',
      async (post) => {
        sendJson.mockResolvedValue([{ id: '78', media_attachments: [] }, post])

        await expect(reader.readPage(session, '1', null)).rejects.toThrow(PixelfedError)
      },
    )

    it('keeps a post with no photo', async () => {
      sendJson.mockResolvedValue([{ id: '77', media_attachments: [] }])

      const posts = await reader.readPage(session, '1', null)

      expect(posts).toEqual([
        { id: '77', url: 'https://pixelfed.example', createdAt: null, mediaIds: [] },
      ])
    })
  })
})

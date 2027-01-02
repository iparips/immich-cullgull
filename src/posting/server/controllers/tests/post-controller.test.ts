// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import { PostingRefusal } from '../../../models/posting-refusal'
import { RefreshOutcome } from '../../../groups/models/refresh-outcome'
import { PixelfedError } from '../../../pixelfed'
import { aPostsView } from '../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PostController } from '../post-controller'
import { PostingRouter } from '../posting-router'

describe('PostController', () => {
  const view = aPostsView({ readAt: '2027-01-01T10:00:00.000Z' })
  let fake: ReturnType<typeof aFakePostServices>
  const send = async (method: string, path: string, body?: string) => {
    const answer = await new PostingRouter(new PostController(fake.services).routes).handle(
      new Request(`http://posts.test${path}`, { method, body }),
    )
    return answer as Response
  }

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
  })

  it('returns the albums from GET /api/albums', async () => {
    const albums = [{ id: 'album-1', name: 'Lisbon', photoCount: 3, createdAt: '2026-05-01' }]
    fake.albumReader.listAlbums.mockResolvedValue(albums)

    expect(await (await send('GET', '/api/albums')).json()).toEqual(albums)
  })

  it('returns the view from GET /api/posts', async () => {
    expect(await (await send('GET', '/api/posts')).json()).toEqual(view)
  })

  describe('PUT /api/album', () => {
    it('chooses the album and returns the view', async () => {
      fake.refresher.choose.mockResolvedValue(new RefreshOutcome(0, 0, null))

      const response = await send('PUT', '/api/album', '{"id":"album-1","name":"Lisbon"}')

      expect(fake.refresher.choose).toHaveBeenCalledWith({ id: 'album-1', name: 'Lisbon' })
      expect(await response.json()).toEqual(view)
    })

    it.each(['{"id":"album-1"}', '{"name":"Lisbon"}', 'null', 'not JSON'])(
      'throws BadRequest when the body is %s',
      async (body) => {
        await expect(send('PUT', '/api/album', body)).rejects.toThrow(BadRequest)
      },
    )
  })

  describe('POST /api/refresh', () => {
    const keys = new Set(['key-1'])

    beforeEach(() => {
      fake.viewReader.listKeys.mockReturnValue(keys)
    })

    it('returns the view, logs the counts and deletes the unused files', async () => {
      fake.refresher.refresh.mockResolvedValue(new RefreshOutcome(2, 7, null))

      const response = await send('POST', '/api/refresh')

      expect(fake.logger.info.mock.calls).toEqual([['Album read: 2 groups, 7 photos']])
      expect(fake.logger.warn).not.toHaveBeenCalled()
      expect(fake.preparedRepository.deleteAllBut).toHaveBeenCalledWith(keys)
      expect(fake.viewReader.read).toHaveBeenCalledWith(false)
      expect(await response.json()).toEqual(view)
    })

    it('warns in the view and the log when the limits were not read', async () => {
      const error = new PixelfedError('pixelfed.example answered 500.', 500)
      fake.refresher.refresh.mockResolvedValue(new RefreshOutcome(2, 7, error))

      await send('POST', '/api/refresh')

      expect(fake.logger.warn.mock.calls).toEqual([['Limits not read: status 500']])
      expect(fake.viewReader.read).toHaveBeenCalledWith(true)
    })
  })

  describe('PUT /api/posts/{id}/caption and .../alt-text', () => {
    it('saves the caption and answers 204', async () => {
      const response = await send('PUT', '/api/posts/12/caption', '{"caption":""}')

      expect(fake.texts.saveTyped).toHaveBeenCalledWith(12, null, '')
      expect(fake.queue.markEdited).toHaveBeenCalledExactlyOnceWith(12)
      expect(response.status).toBe(204)
    })

    it('saves the alt text and answers 204', async () => {
      const path = '/api/posts/12/photos/photo-1/alt-text'

      const response = await send('PUT', path, '{"altText":"A tram"}')

      expect(fake.texts.saveTyped).toHaveBeenCalledWith(12, 'photo-1', 'A tram')
      expect(fake.queue.markEdited).toHaveBeenCalledExactlyOnceWith(12)
      expect(response.status).toBe(204)
    })

    it.each(['/api/posts/12/caption', '/api/posts/12/photos/photo-1/alt-text'])(
      'throws BadRequest when the body of %s holds no text',
      async (path) => {
        await expect(send('PUT', path, '{"caption":1,"altText":null}')).rejects.toThrow(BadRequest)
      },
    )
  })

  describe('when the post is locked', () => {
    it.each([
      ['caption', '{"caption":"Boats"}'],
      ['photos/photo-1/alt-text', '{"altText":"A boat"}'],
      ['order', '{"assetIds":["b","a"]}'],
    ])('throws and saves nothing from PUT %s', async (path, body) => {
      fake.deliveries.isLocked.mockReturnValue(true)

      await expect(send('PUT', `/api/posts/12/${path}`, body)).rejects.toThrow(
        PostingRefusal.locked(),
      )

      expect(fake.deliveries.isLocked).toHaveBeenCalledWith(12)
      expect(fake.texts.saveTyped).not.toHaveBeenCalled()
      expect(fake.posts.saveOrder).not.toHaveBeenCalled()
      expect(fake.queue.markEdited).not.toHaveBeenCalled()
    })
  })

  describe('PUT /api/posts/{id}/order', () => {
    it('saves the order and returns the view', async () => {
      const response = await send('PUT', '/api/posts/12/order', '{"assetIds":["b","a"]}')

      expect(fake.posts.saveOrder).toHaveBeenCalledWith(12, ['b', 'a'])
      expect(fake.queue.markEdited).toHaveBeenCalledExactlyOnceWith(12)
      expect(await response.json()).toEqual(view)
    })

    it.each(['{"assetIds":"b"}', '{"assetIds":["b",1]}', 'null', 'not JSON'])(
      'throws BadRequest when the body is %s',
      async (body) => {
        await expect(send('PUT', '/api/posts/12/order', body)).rejects.toThrow(BadRequest)
      },
    )
  })
})

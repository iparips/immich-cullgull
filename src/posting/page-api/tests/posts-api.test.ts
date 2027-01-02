import { beforeEach, describe, expect, it, vi } from 'vitest'
import { JsonClient } from '../../../shared/page-client'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { aGroupingAnswer, aPostsView } from '../../testUtils/a-posts-view'
import { PostsApi } from '../posts-api'

describe('PostsApi', () => {
  it('returns the connection from readConnection', async () => {
    const view = { account: null, signInFailure: null }
    const fetchFn = vi.fn<FetchFn>().mockResolvedValue(Response.json(view))

    const answer = await new PostsApi(new JsonClient(fetchFn)).readConnection()

    expect(fetchFn).toHaveBeenCalledWith('/api/connection', {})
    expect(answer).toEqual(view)
  })

  it('posts the server from startSignIn', async () => {
    const fetchFn = vi.fn<FetchFn>().mockResolvedValue(new Response(null, { status: 204 }))

    await new PostsApi(new JsonClient(fetchFn)).startSignIn('pixelfed.example')

    expect(fetchFn).toHaveBeenCalledWith('/api/sign-in', {
      method: 'POST',
      body: '{"server":"pixelfed.example"}',
    })
  })

  describe('the methods for groups', () => {
    const view = aPostsView()
    const fetchFn = vi.fn<FetchFn>()
    const api = new PostsApi(new JsonClient(fetchFn))

    beforeEach(() => {
      fetchFn.mockReset()
      fetchFn.mockImplementation(() => Promise.resolve(Response.json(view)))
    })

    it('reads the albums from listAlbums', async () => {
      await api.listAlbums()

      expect(fetchFn).toHaveBeenCalledWith('/api/albums', {})
    })

    it('returns the view from readPosts', async () => {
      const answer = await api.readPosts()

      expect(fetchFn).toHaveBeenCalledWith('/api/posts', {})
      expect(answer).toEqual(view)
    })

    it('puts the ID and the name alone from chooseAlbum, and returns the view', async () => {
      const album = { id: 'album-1', name: 'Lisbon', photoCount: 3, createdAt: '2026-05-01' }

      const answer = await api.chooseAlbum(album)

      expect(fetchFn).toHaveBeenCalledWith('/api/album', {
        method: 'PUT',
        body: '{"id":"album-1","name":"Lisbon"}',
      })
      expect(answer).toEqual(view)
    })

    it('puts the posting times from savePostingTimes, and returns the view', async () => {
      const times = { weekdays: [1], clockTime: '18:00', timeZone: 'Europe/Paris' }

      const answer = await api.savePostingTimes(times)

      expect(fetchFn).toHaveBeenCalledWith('/api/posting-times', {
        method: 'PUT',
        body: JSON.stringify(times),
      })
      expect(answer).toEqual(view)
    })

    it('posts from refresh, and returns the view', async () => {
      const answer = await api.refresh()

      expect(fetchFn).toHaveBeenCalledWith(
        '/api/refresh',
        expect.objectContaining({ method: 'POST' }),
      )
      expect(answer).toEqual(view)
    })

    it('puts the caption from saveCaption, and keeps going as the page closes', async () => {
      await api.saveCaption(12, 'Trams')

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/caption', {
        method: 'PUT',
        body: '{"caption":"Trams"}',
        keepalive: true,
      })
    })

    it('puts the alt text from saveAltText, and keeps going as the page closes', async () => {
      await api.saveAltText(12, 'photo-1', 'A tram')

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/photos/photo-1/alt-text', {
        method: 'PUT',
        body: '{"altText":"A tram"}',
        keepalive: true,
      })
    })

    it('puts the IDs in order from saveOrder, and returns the view', async () => {
      const answer = await api.saveOrder(12, ['b', 'a'])

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/order', {
        method: 'PUT',
        body: '{"assetIds":["b","a"]}',
      })
      expect(answer).toEqual(view)
    })

    it.each([
      ['/api/posts', { title: 'Trams', slug: '2026-12/trams' }, 'makeGroup'],
      ['/api/posts/12/photos', {}, 'addPhotos'],
      ['/api/posts/12/undo', {}, 'undoGrouping'],
      ['/api/posts/12/take-out', {}, 'takeOut'],
    ] as const)('posts to %s, with %j and the photos, from %s', async (path, name, method) => {
      const answer = aGroupingAnswer({ changedIds: ['a'] })
      fetchFn.mockResolvedValue(Response.json(answer))

      const answered =
        method === 'makeGroup'
          ? await api.makeGroup({ title: name.title, slug: name.slug }, ['a'])
          : await api[method](12, ['a'])

      const [[calledPath, init]] = fetchFn.mock.calls
      expect([calledPath, init.method]).toEqual([path, 'POST'])
      expect(JSON.parse(init.body as string)).toEqual({ ...name, assetIds: ['a'] })
      expect(answered).toEqual(answer)
    })

    it('posts what was confirmed from publish, and returns the view', async () => {
      const photos = [{ assetId: 'a', altText: 'A tram', preparedKey: 'key-a' }]
      const request = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos }

      const answer = await api.publish(12, request)

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/publish', {
        method: 'POST',
        body: JSON.stringify(request),
      })
      expect(answer).toEqual(view)
    })

    it('posts from checkAgain, and returns the view', async () => {
      const answer = await api.checkAgain(12)

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/check', { method: 'POST', body: '{}' })
      expect(answer).toEqual(view)
    })

    it('posts what is not saved from suggest, and returns the view', async () => {
      const request = { isAgain: true, unsaved: [{ key: null, text: 'Trams' }] }

      const answer = await api.suggest(12, request)

      expect(fetchFn).toHaveBeenCalledWith('/api/posts/12/suggestions', {
        method: 'POST',
        body: JSON.stringify(request),
      })
      expect(answer).toEqual(view)
    })

    it.each([
      ['/api/posts/12/opened', 'openGroup'],
      ['/api/posts/12/suggestions/undo', 'undoSuggestion'],
    ] as const)('posts to %s from %s, and returns the view', async (path, method) => {
      const answer = await api[method](12)

      expect(fetchFn).toHaveBeenCalledWith(path, { method: 'POST', body: '{}' })
      expect(answer).toEqual(view)
    })

    it('puts the choice from saveSuggests, and returns the view', async () => {
      const answer = await api.saveSuggests(false)

      expect(fetchFn).toHaveBeenCalledWith('/api/settings/suggestions', {
        method: 'PUT',
        body: '{"isOn":false}',
      })
      expect(answer).toEqual(view)
    })

    it('reads how far Mistral is from readSuggestions', async () => {
      fetchFn.mockResolvedValue(Response.json([]))

      expect(await api.readSuggestions()).toEqual([])
      expect(fetchFn).toHaveBeenCalledWith('/api/suggestions', {})
    })

    it('reads the deliveries from readDeliveries', async () => {
      fetchFn.mockResolvedValue(Response.json([]))

      expect(await api.readDeliveries()).toEqual([])
      expect(fetchFn).toHaveBeenCalledWith('/api/deliveries', {})
    })

    it("gives the picture's path, with its position, from getPhotoUrl", () => {
      expect(PostsApi.getPhotoUrl('key-1', 2)).toBe('/api/photos/key-1?position=2')
    })

    it('names the post and the position from getHistoryPhotoUrl', () => {
      expect(PostsApi.getHistoryPhotoUrl(12, 2)).toBe('/api/history/12/photos/2')
    })

    it('gives the path of a photo of the album, with the version of an edited one', () => {
      const edited = aPhoto({ id: 'b', pictureVersion: 'A+ 1' })

      expect(PostsApi.getAlbumPhotoUrl(aPhoto({ id: 'a' }), 'thumbnail')).toBe(
        '/api/album-photos/a/thumbnail',
      )
      expect(PostsApi.getAlbumPhotoUrl(edited, 'preview')).toBe(
        '/api/album-photos/b/preview?v=A%2B+1',
      )
    })

    it("gives the server's message from readPhotoFailure when it refuses the picture", async () => {
      const message = 'Immich has no preview of tram.jpg yet.'
      fetchFn.mockResolvedValue(Response.json({ message }, { status: 502 }))

      expect(await api.readPhotoFailure('key-1')).toBe(message)
      expect(fetchFn).toHaveBeenCalledWith('/api/photos/key-1', {})
    })

    it('gives null from readPhotoFailure when the picture answers', async () => {
      expect(await api.readPhotoFailure('key-1')).toBeNull()
    })
  })
})

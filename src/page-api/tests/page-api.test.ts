import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import type { FetchFn } from '../../wire/models/fetch-fn'
import { PageApi } from '../page-api'

describe('PageApi', () => {
  const fetchFn = vi.fn<FetchFn>()
  const api = new PageApi(fetchFn)

  beforeEach(() => {
    fetchFn.mockReset().mockResolvedValue(new Response(null, { status: 204 }))
  })

  describe('reading', () => {
    it('returns the albums from listAlbums', async () => {
      const albums = [{ id: 'album-1', name: 'Beach Holiday', photoCount: 3 }]
      fetchFn.mockResolvedValue(Response.json(albums))

      const answer = await api.listAlbums()

      expect(fetchFn).toHaveBeenCalledWith('/api/albums', {})
      expect(answer).toEqual(albums)
    })

    it("throws with the server's message when it answers an error", async () => {
      fetchFn.mockResolvedValue(Response.json({ message: 'Immich said no' }, { status: 502 }))

      await expect(api.listAlbums()).rejects.toThrow('Immich said no')
    })

    it("returns the album's contents from readAlbum", async () => {
      fetchFn.mockResolvedValue(Response.json({ photos: [] }))

      const answer = await api.readAlbum('album-1')

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1', {})
      expect(answer).toEqual({ photos: [] })
    })

    it('returns the names by photo from readOtherAlbumNames', async () => {
      fetchFn.mockResolvedValue(Response.json({ a: ['Photo Frame'] }))

      const answer = await api.readOtherAlbumNames('album-1')

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/other-albums', {})
      expect(answer).toEqual({ a: ['Photo Frame'] })
    })
  })

  describe('changing', () => {
    it('sends the mark from setMark', async () => {
      await api.setMark('photo-1', 'culled')

      expect(fetchFn).toHaveBeenCalledWith('/api/marks/photo-1', {
        method: 'PUT',
        body: '{"mark":"culled"}',
      })
    })

    it('sends the photos from trashCulled, and returns the outcome', async () => {
      const outcome = { movedIds: ['a'], keptIds: [], failure: null }
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.trashCulled('album-1', ['a'])

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/trash-culled', {
        method: 'POST',
        body: '{"photoIds":["a"]}',
      })
      expect(answer).toEqual(outcome)
    })

    it('sends the IDs from restore', async () => {
      await api.restore(['a'])

      expect(fetchFn).toHaveBeenCalledWith('/api/restore', {
        method: 'POST',
        body: '{"photoIds":["a"]}',
      })
    })

    it('sends the IDs from markLookedAt', async () => {
      await api.markLookedAt(['a', 'b'])

      expect(fetchFn).toHaveBeenCalledWith('/api/looked-at', {
        method: 'POST',
        body: '{"photoIds":["a","b"]}',
      })
    })

    it('sends photos and keepers from trash, and returns the outcome', async () => {
      const outcome = { movedIds: ['a'], keptIds: [], failure: null }
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.trash('album-1', { photoIds: ['a'], keeperIds: ['k'] })

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/trash', {
        method: 'POST',
        body: '{"photoIds":["a"],"keeperIds":["k"]}',
      })
      expect(answer).toEqual(outcome)
    })
  })

  describe('images', () => {
    const { signal } = new AbortController()

    it('returns the file from downloadFullSize', async () => {
      fetchFn.mockResolvedValue(new Response('pixels'))

      const file = await api.downloadFullSize(aPhoto({ id: 'photo-1' }), signal)

      expect(fetchFn).toHaveBeenCalledWith('/api/photos/photo-1/full-size', { signal })
      expect(await file.text()).toBe('pixels')
    })

    it('rejects with the abort error when the signal aborts', async () => {
      const abortError = new DOMException('Aborted', 'AbortError')
      fetchFn.mockRejectedValue(abortError)

      await expect(api.downloadFullSize(aPhoto(), signal)).rejects.toBe(abortError)
    })

    it.each([
      [false, '/api/photos/photo-1/preview'],
      [true, '/api/photos/photo-1/preview?edited=1'],
    ])('flags an edited photo in getImageUrl: %s', (isEdited, url) => {
      expect(PageApi.getImageUrl(aPhoto({ id: 'photo-1', isEdited }), 'preview')).toBe(url)
    })
  })
})

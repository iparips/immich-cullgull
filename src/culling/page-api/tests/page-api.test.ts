import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { FetchFn } from '../../../shared/wire/models/fetch-fn'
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

    it('returns the albums by photo from readOtherAlbums', async () => {
      fetchFn.mockResolvedValue(Response.json({ a: [{ id: 'album-2', name: 'Photo Frame' }] }))

      const answer = await api.readOtherAlbums('album-1')

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/other-albums', {})
      expect(answer).toEqual({ a: [{ id: 'album-2', name: 'Photo Frame' }] })
    })
  })

  describe('adding to an album', () => {
    const outcome = { albumId: 'album-2', addedCount: 2 }

    it('returns the albums and the IDs of the recent ones from listAddableAlbums', async () => {
      const addable = { albums: [], recentAlbumIds: ['album-2'] }
      fetchFn.mockResolvedValue(Response.json(addable))

      const answer = await api.listAddableAlbums()

      expect(fetchFn).toHaveBeenCalledWith('/api/addable-albums', {})
      expect(answer).toEqual(addable)
    })

    it('sends the photos and returns the outcome from addToAlbum', async () => {
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.addToAlbum('album-2', ['a', 'b'])

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-2/photos', {
        method: 'POST',
        body: '{"photoIds":["a","b"]}',
      })
      expect(answer).toEqual(outcome)
    })

    it('sends the name and the photos and returns the outcome from addToNewAlbum', async () => {
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.addToNewAlbum('Beach', ['a', 'b'])

      expect(fetchFn).toHaveBeenCalledWith('/api/albums', {
        method: 'POST',
        body: '{"name":"Beach","photoIds":["a","b"]}',
      })
      expect(answer).toEqual(outcome)
    })

    it.each([
      ['removeFromAlbum', 'remove-photos'],
      ['putBackInAlbum', 'put-back-photos'],
    ] as const)('sends the photos and returns the outcome from %s', async (method, path) => {
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api[method]('album-2', ['a', 'b'])

      expect(fetchFn).toHaveBeenCalledWith(`/api/albums/album-2/${path}`, {
        method: 'POST',
        body: '{"photoIds":["a","b"]}',
      })
      expect(answer).toEqual(outcome)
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

    it('sends isFavourite from setFavourite', async () => {
      await api.setFavourite('photo-1', false)

      expect(fetchFn).toHaveBeenCalledWith('/api/favourites/photo-1', {
        method: 'PUT',
        body: '{"isFavourite":false}',
      })
    })

    it('sends the photos from archive, and returns the outcome', async () => {
      const outcome = { trashedIds: [], archivedIds: ['a'], keptIds: [], failure: null }
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.archive('album-1', ['a'])

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/archive', {
        method: 'POST',
        body: '{"photoIds":["a"]}',
      })
      expect(answer).toEqual(outcome)
    })

    it('sends the three lists from undo', async () => {
      await api.undo({
        trashedIds: ['a'],
        archivedIds: ['b'],
        culledIds: ['b'],
      })

      expect(fetchFn).toHaveBeenCalledWith('/api/undo', {
        method: 'POST',
        body: '{"trashedIds":["a"],"archivedIds":["b"],"culledIds":["b"]}',
      })
    })

    it('sends the IDs from markLookedAt', async () => {
      await api.markLookedAt(['a', 'b'])

      expect(fetchFn).toHaveBeenCalledWith('/api/looked-at', {
        method: 'POST',
        body: '{"photoIds":["a","b"]}',
      })
    })

    it('sends the two lists from applyMarks, and returns the outcome', async () => {
      const outcome = { trashedIds: ['a'], archivedIds: [], keptIds: [], failure: null }
      fetchFn.mockResolvedValue(Response.json(outcome))

      const answer = await api.applyMarks('album-1', {
        trashIds: ['a'],
        keeperIds: ['k'],
        trashesUnpicked: true,
      })

      expect(fetchFn).toHaveBeenCalledWith('/api/albums/album-1/apply-marks', {
        method: 'POST',
        body: '{"trashIds":["a"],"keeperIds":["k"],"trashesUnpicked":true}',
      })
      expect(answer).toEqual(outcome)
    })
  })

  it('posts only the ID and isEdited of each screenshot, with the signal, and returns the answer', async () => {
    const weeklyPicks = { picks: [], quotes: [], nothingFoundIds: ['a'], unusableIds: [] }
    fetchFn.mockResolvedValue(Response.json(weeklyPicks))
    const { signal } = new AbortController()

    const answer = await api.readWeeklyPicks([aPhoto({ id: 'a', isEdited: true })], signal)

    expect(fetchFn).toHaveBeenCalledWith('/api/weekly-picks', {
      method: 'POST',
      body: '{"screenshots":[{"id":"a","isEdited":true}]}',
      signal,
    })
    expect(answer).toEqual(weeklyPicks)
  })

  describe('images', () => {
    it('leaves out the edit in getWholePreviewUrl', () => {
      expect(PageApi.getWholePreviewUrl('photo-1')).toBe('/api/photos/photo-1/preview')
    })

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
      ['no version for an unedited photo', null, '/api/photos/photo-1/preview'],
      [
        'the version of an edited photo',
        '2026-05-02T10:00:00.000Z',
        '/api/photos/photo-1/preview?edited=1&v=2026-05-02T10%3A00%3A00.000Z',
      ],
    ])('has %s in getImageUrl', (_, pictureVersion, url) => {
      const photo = aPhoto({ id: 'photo-1', isEdited: pictureVersion !== null, pictureVersion })

      expect(PageApi.getImageUrl(photo, 'preview')).toBe(url)
    })
  })
})

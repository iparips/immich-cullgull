// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { AlbumReader } from '../album-reader'
import { aFakeSearcher, aFakeSender } from '../../tests/fakes'

const anAlbum = (id: string, assetCount = 5) => ({ id, albumName: `Name of ${id}`, assetCount })

type Role = 'owner' | 'editor' | 'viewer'

const DATES = { createdAt: '2026-05-01T10:00:00.000Z', updatedAt: '2026-06-01T10:00:00.000Z' }

const anAlbumWith = (id: string, members: [userId: string, role: Role][]) => ({
  ...anAlbum(id),
  ...DATES,
  albumUsers: members.map(([userId, role]) => ({ user: { id: userId }, role })),
})

describe('AlbumReader', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let reader: AlbumReader

  beforeEach(() => {
    const fakeSender = aFakeSender()
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    reader = new AlbumReader(fakeSender.sender, fakeSearcher.searcher)
  })

  it('returns each album with its photo count from listAlbums', async () => {
    sendJson.mockResolvedValue([
      {
        id: 'album-1',
        albumName: 'Beach Holiday',
        assetCount: 12,
        createdAt: '2026-05-01T10:00:00.000Z',
      },
    ])

    const albums = await reader.listAlbums()

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/albums')
    expect(albums).toEqual([
      {
        id: 'album-1',
        name: 'Beach Holiday',
        photoCount: 12,
        createdAt: '2026-05-01T10:00:00.000Z',
      },
    ])
  })

  describe('listAddableOf', () => {
    it("returns the user's albums and those they may edit, and no other", async () => {
      const own = anAlbumWith('own', [['me', 'owner']])
      const editable = anAlbumWith('editable', [
        ['ann', 'owner'],
        ['me', 'editor'],
      ])
      const viewable = anAlbumWith('viewable', [
        ['ann', 'owner'],
        ['me', 'viewer'],
      ])
      sendJson.mockResolvedValue([own, editable, viewable])

      const albums = await reader.listAddableOf('photo-1', 'me')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/albums?assetId=photo-1']])
      expect(albums).toEqual([
        { id: 'own', name: 'Name of own' },
        { id: 'editable', name: 'Name of editable' },
      ])
    })
  })

  describe('listAddable', () => {
    const OWNED = anAlbumWith('owned', [['me', 'owner']])

    const listIds = async (owned: unknown[], shared: unknown[]) => {
      sendJson.mockResolvedValueOnce(owned).mockResolvedValueOnce(shared)
      return (await reader.listAddable()).map(({ id }) => id)
    }

    it('returns the owned and the shared albums with their dates and photo counts', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['me', 'editor'],
      ])
      sendJson.mockResolvedValueOnce([OWNED]).mockResolvedValueOnce([shared])

      const albums = await reader.listAddable()

      expect(sendJson.mock.calls).toEqual([
        ['GET', '/api/albums?isOwned=true'],
        ['GET', '/api/albums?isOwned=false'],
      ])
      expect(albums).toEqual([
        { id: 'owned', name: 'Name of owned', photoCount: 5, ...DATES },
        { id: 'shared', name: 'Name of shared', photoCount: 5, ...DATES },
      ])
    })

    it('returns an owned album when its other member is a viewer', async () => {
      const owned = anAlbumWith('owned', [
        ['me', 'owner'],
        ['ann', 'viewer'],
      ])

      expect(await listIds([owned], [])).toEqual(['owned'])
    })

    it('returns a shared album when the user is an editor and another a viewer', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['bob', 'viewer'],
        ['me', 'editor'],
      ])

      expect(await listIds([OWNED], [shared])).toEqual(['owned', 'shared'])
    })

    it('leaves out a shared album when the user is a viewer and another an editor', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['bob', 'editor'],
        ['me', 'viewer'],
      ])

      expect(await listIds([OWNED], [shared])).toEqual(['owned'])
    })

    it('goes by whether any member is an editor when the user owns no album', async () => {
      const withEditor = anAlbumWith('with-editor', [
        ['ann', 'owner'],
        ['bob', 'editor'],
      ])
      const onlyViewers = anAlbumWith('only-viewers', [
        ['ann', 'owner'],
        ['bob', 'viewer'],
      ])

      expect(await listIds([], [withEditor, onlyViewers])).toEqual(['with-editor'])
    })
  })

  describe('readPhotos', () => {
    it('returns the photos not archived, oldest first', async () => {
      const later = aPhoto({ id: 'a', takenAt: '2026-05-01T10:00:05.000Z' })
      const earlier = aPhoto({ id: 'b', takenAt: '2026-05-01T10:00:01.000Z' })
      findPhotos.mockResolvedValue([later, earlier])

      const photos = await reader.readPhotos('album-1')

      expect(findPhotos).toHaveBeenCalledWith(
        {
          albumIds: { any: ['album-1'] },
          visibility: { eq: 'timeline' },
        },
        true,
      )
      expect(photos).toEqual([earlier, later])
    })

    it('asks for every photo in the timeline when given that instead of an album', async () => {
      await reader.readPhotos('timeline')

      expect(findPhotos).toHaveBeenCalledWith(
        {
          visibility: { eq: 'timeline' },
        },
        true,
      )
    })

    it('orders photos by ID when they were taken at the same moment', async () => {
      findPhotos.mockResolvedValue([aPhoto({ id: 'b' }), aPhoto({ id: 'a' })])

      const photos = await reader.readPhotos('album-1')

      expect(photos.map(({ id }) => id)).toEqual(['a', 'b'])
    })
  })

  describe('readOtherAlbums', () => {
    const X = { id: 'x', name: 'Name of x' }
    const Y = { id: 'y', name: 'Name of y' }

    it('lists the ID and name of both when a photo is in two other albums', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      const otherAlbums = await reader.readOtherAlbums('open')

      expect(findPhotos.mock.calls).toEqual([
        [{ albumIds: { all: ['open', 'x'] } }],
        [{ albumIds: { all: ['open', 'y'] } }],
      ])
      expect(otherAlbums).toEqual({ 'photo-1': [X, Y] })
    })

    it('lists both when two other albums have the same name', async () => {
      const namesakes = ['x', 'y'].map((id) => ({ ...anAlbum(id), albumName: 'Beach' }))
      sendJson.mockResolvedValue(namesakes)
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      expect(await reader.readOtherAlbums('open')).toEqual({
        'photo-1': [
          { id: 'x', name: 'Beach' },
          { id: 'y', name: 'Beach' },
        ],
      })
    })

    it('leaves out a photo that is in no other album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x')])

      expect(await reader.readOtherAlbums('open')).toEqual({})
    })

    it("names every album of the timeline's photos", async () => {
      sendJson.mockResolvedValue([anAlbum('x')])
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      const otherAlbums = await reader.readOtherAlbums('timeline')

      expect(findPhotos.mock.calls).toEqual([
        [{ visibility: { eq: 'timeline' }, albumIds: { any: ['x'] } }],
      ])
      expect(otherAlbums).toEqual({ 'photo-1': [X] })
    })

    it('does not search an empty album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x', 0)])

      await reader.readOtherAlbums('open')

      expect(findPhotos).not.toHaveBeenCalled()
    })

    it('rejects when one search fails, so no album is silently missing', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockRejectedValueOnce(new Error('search failed'))

      await expect(reader.readOtherAlbums('open')).rejects.toThrow('search failed')
    })
  })
})

// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aFakeAlbumAdder, aFakeImmich } from '../../tests/fakes'
import { ApiRouter } from '../api-router'
import type { ApiServices } from '../route'

const ALBUM = '11111111-1111-4111-8111-111111111111'
const PHOTO = '22222222-2222-4222-8222-222222222222'

const DATES = { createdAt: '2026-05-01T10:00:00.000Z', updatedAt: '2026-06-01T10:00:00.000Z' }
const OUTCOME = {
  albumId: ALBUM,
  inAlbumIds: [PHOTO],
  addedCount: 1,
  alreadyInCount: 0,
  refusals: [],
  rememberFailure: null,
}

describe('AlbumAddController', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let fake: ReturnType<typeof aFakeAlbumAdder>
  let router: ApiRouter

  const send = (method: string, path: string, body?: unknown) =>
    router.handle(
      new Request(`http://localhost:2285${path}`, { method, body: JSON.stringify(body) }),
    )

  beforeEach(() => {
    immich = aFakeImmich()
    fake = aFakeAlbumAdder()
    vi.spyOn(fake.albumAdder, 'addToAlbum').mockResolvedValue(OUTCOME)
    vi.spyOn(fake.albumAdder, 'addToNewAlbum').mockResolvedValue(OUTCOME)
    router = new ApiRouter({ ...immich, ...fake } as unknown as ApiServices)
  })

  it('returns the albums that can be added to, and the IDs of the recent ones', async () => {
    const album = { id: ALBUM, name: 'Beach', photoCount: 3, ...DATES }
    immich.listAddable.mockResolvedValue([album])
    fake.readRecentAlbums.mockResolvedValue([ALBUM])

    const response = await send('GET', '/api/addable-albums')

    expect(await response?.json()).toEqual({ albums: [album], recentAlbumIds: [ALBUM] })
  })

  it('passes on the album and its photos, and returns the outcome', async () => {
    const response = await send('POST', `/api/albums/${ALBUM}/photos`, { photoIds: [PHOTO] })

    expect(fake.albumAdder.addToAlbum).toHaveBeenCalledWith(ALBUM, [PHOTO])
    expect(await response?.json()).toEqual(OUTCOME)
  })

  it('passes on the trimmed name of a new album and its photos, and returns the outcome', async () => {
    const response = await send('POST', '/api/albums', { name: ' Beach ', photoIds: [PHOTO] })

    expect(fake.albumAdder.addToNewAlbum).toHaveBeenCalledWith('Beach', [PHOTO])
    expect(await response?.json()).toEqual(OUTCOME)
  })

  it("still returns the picker's list from the path that makes an album", async () => {
    await send('GET', '/api/albums')

    expect(immich.listAlbums).toHaveBeenCalled()
    expect(fake.albumAdder.addToNewAlbum).not.toHaveBeenCalled()
  })

  it.each([
    ['the timeline', '/api/albums/timeline/photos', { photoIds: [PHOTO] }],
    ['a malformed album ID', '/api/albums/not-a-uuid/photos', { photoIds: [PHOTO] }],
    ['a malformed photo ID', `/api/albums/${ALBUM}/photos`, { photoIds: ['not-a-uuid'] }],
    ['a malformed photo ID in a new album', '/api/albums', { name: 'Beach', photoIds: [7] }],
  ])('answers 400 and adds nothing for %s', async (_, path, body) => {
    const response = await send('POST', path, body)

    expect(response?.status).toBe(400)
    expect(fake.albumAdder.addToAlbum).not.toHaveBeenCalled()
    expect(fake.albumAdder.addToNewAlbum).not.toHaveBeenCalled()
  })

  it.each([
    ['blank', { name: '  ' }],
    ['missing', {}],
    ['not text', { name: 7 }],
  ])('answers 400 and makes no album when the name is %s', async (_, named) => {
    const response = await send('POST', '/api/albums', { ...named, photoIds: [PHOTO] })

    expect(fake.albumAdder.addToNewAlbum).not.toHaveBeenCalled()
    expect(response?.status).toBe(400)
    expect(await response?.json()).toEqual({ message: 'A new album needs a name.' })
  })
})

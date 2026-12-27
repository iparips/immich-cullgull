// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoIdRepository } from '../../../photo-ids'
import { aPhoto } from '../../../testUtils/a-photo'
import { ApiRoutes } from '../api-routes'
import { PhotoTrasher } from '../../photo-trasher'
import { RestTrasher } from '../../rest-trasher'
import { aFakeImmich } from '../../tests/fakes'

const ALBUM = '11111111-1111-4111-8111-111111111111'
const PHOTO = '22222222-2222-4222-8222-222222222222'
const OTHER = '33333333-3333-4333-8333-333333333333'

describe('ApiRoutes', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let lookedAtRepository: PhotoIdRepository
  let photoTrasher: PhotoTrasher
  let restTrasher: RestTrasher
  let routes: ApiRoutes

  const send = (method: string, path: string, body?: unknown) =>
    routes.handle(
      new Request(`http://localhost:2285${path}`, { method, body: JSON.stringify(body) }),
    )

  beforeEach(() => {
    immich = aFakeImmich()
    lookedAtRepository = new PhotoIdRepository('/nowhere')
    vi.spyOn(lookedAtRepository, 'readAll').mockResolvedValue(new Set())
    vi.spyOn(lookedAtRepository, 'add').mockResolvedValue()
    photoTrasher = new PhotoTrasher(immich.assetTrasher, immich.albumReader)
    vi.spyOn(photoTrasher, 'restore').mockResolvedValue()
    restTrasher = new RestTrasher(photoTrasher, immich.markRepository)
    vi.spyOn(restTrasher, 'trash').mockResolvedValue({ movedIds: [], keptIds: [], failure: null })
    vi.spyOn(restTrasher, 'trashCulled')
    routes = new ApiRoutes({
      ...immich,
      lookedAtRepository,
      photoTrasher,
      restTrasher,
      fullSizePixelBudget: 9,
    })
  })

  describe('albums', () => {
    it('returns the list', async () => {
      immich.listAlbums.mockResolvedValue([
        { id: ALBUM, name: 'Beach Holiday', photoCount: 3, createdAt: '2026-05-01T10:00:00.000Z' },
      ])

      const response = await send('GET', '/api/albums')

      expect(await response?.json()).toEqual([
        { id: ALBUM, name: 'Beach Holiday', photoCount: 3, createdAt: '2026-05-01T10:00:00.000Z' },
      ])
    })

    it("returns an album's photos, marks, looked-at IDs, trash state and pixel budget", async () => {
      const photo = aPhoto({ id: PHOTO })
      immich.readPhotos.mockResolvedValue([photo])
      const marks = { pickedIds: ['p'], culledIds: ['c'] }
      immich.readMarks.mockResolvedValue({ ...marks, archivedIds: [PHOTO, OTHER] })
      vi.mocked(lookedAtRepository.readAll).mockResolvedValue(new Set([PHOTO, OTHER]))

      const response = await send('GET', `/api/albums/${ALBUM}`)

      expect(immich.readPhotos).toHaveBeenCalledWith(ALBUM)
      expect(await response?.json()).toEqual({
        photos: [photo],
        ...marks,
        archivedIds: [PHOTO],
        lookedAtIds: [PHOTO],
        isTrashOn: true,
        fullSizePixelBudget: 9,
      })
    })

    it('reads the photos that are in no album', async () => {
      await send('GET', '/api/albums/no-album')

      expect(immich.readPhotos).toHaveBeenCalledWith('no-album')
    })

    it('returns the other album names by photo', async () => {
      immich.readOtherAlbumNames.mockResolvedValue({ [PHOTO]: ['Photo Frame'] })

      const response = await send('GET', `/api/albums/${ALBUM}/other-albums`)

      expect(immich.readOtherAlbumNames).toHaveBeenCalledWith(ALBUM)
      expect(await response?.json()).toEqual({ [PHOTO]: ['Photo Frame'] })
    })
  })

  describe('changes', () => {
    it.each(['picked', 'culled', 'archived', 'none'])('marks a photo %s', async (mark) => {
      const response = await send('PUT', `/api/marks/${PHOTO}`, { mark })

      expect(immich.setMark).toHaveBeenCalledWith(PHOTO, mark)
      expect(response?.status).toBe(204)
    })

    it('adds the looked-at IDs', async () => {
      const response = await send('POST', '/api/looked-at', { photoIds: [PHOTO] })

      expect(lookedAtRepository.add).toHaveBeenCalledWith([PHOTO])
      expect(response?.status).toBe(204)
    })

    it('returns the outcome of a trash', async () => {
      const outcome = { movedIds: [PHOTO], keptIds: [], failure: null }
      vi.mocked(restTrasher.trash).mockResolvedValue(outcome)
      const request = { photoIds: [PHOTO], keeperIds: [OTHER] }

      const response = await send('POST', `/api/albums/${ALBUM}/trash`, request)

      expect(restTrasher.trash).toHaveBeenCalledWith(ALBUM, request)
      expect(await response?.json()).toEqual(outcome)
    })
  })

  it('restores the photos given', async () => {
    const response = await send('POST', '/api/restore', { photoIds: [PHOTO] })

    expect(photoTrasher.restore).toHaveBeenCalledWith([PHOTO])
    expect(response?.status).toBe(204)
  })

  it('returns the outcome of trashing the culled', async () => {
    const outcome = { movedIds: [PHOTO], keptIds: [], failure: null }
    vi.mocked(restTrasher.trashCulled).mockResolvedValue(outcome)

    const response = await send('POST', `/api/albums/${ALBUM}/trash-culled`, { photoIds: [PHOTO] })

    expect(restTrasher.trashCulled).toHaveBeenCalledWith(ALBUM, [PHOTO])
    expect(await response?.json()).toEqual(outcome)
  })

  describe('images', () => {
    it('streams the body with its type and cache headers, and drops every other header', async () => {
      const headers = { 'content-type': 'image/jpeg', 'cache-control': 'private', 'x-other': 'no' }
      immich.readImage.mockResolvedValue(new Response('pixels', { headers }))

      const response = await send('GET', `/api/photos/${PHOTO}/preview`)

      expect(await response?.text()).toBe('pixels')
      expect(Object.fromEntries(response?.headers ?? [])).toEqual({
        'content-type': 'image/jpeg',
        'cache-control': 'private',
      })
    })

    it("passes on edited and the request's abort signal", async () => {
      immich.readImage.mockResolvedValue(new Response(''))
      const request = new Request(`http://localhost:2285/api/photos/${PHOTO}/full-size?edited=1`)

      await routes.handle(request)

      expect(immich.readImage).toHaveBeenCalledWith(PHOTO, 'full-size', true, request.signal)
    })
  })

  describe('when a request is malformed', () => {
    it.each([
      ['GET', '/api/albums/not-a-uuid', undefined],
      ['PUT', '/api/marks/..%2F..%2Fusers', { mark: 'picked' }],
      ['PUT', `/api/marks/${PHOTO}`, { mark: 'starred' }],
      ['POST', `/api/albums/${ALBUM}/trash-culled`, { photoIds: [7] }],
      ['POST', '/api/looked-at', { photoIds: ['not-a-uuid'] }],
      ['POST', `/api/albums/${ALBUM}/trash`, { photoIds: [PHOTO], keeperIds: [7] }],
      ['POST', `/api/albums/${ALBUM}/trash`, { photoIds: [PHOTO] }],
      ['POST', '/api/looked-at', undefined],
      ['POST', '/api/restore', { photoIds: [7] }],
    ])('answers 400 and calls nothing for %s %s %j', async (method, path, body) => {
      const response = await send(method, path, body)

      expect(response?.status).toBe(400)
      expect(immich.readPhotos).not.toHaveBeenCalled()
      expect(immich.setMark).not.toHaveBeenCalled()
      expect(lookedAtRepository.add).not.toHaveBeenCalled()
      expect(photoTrasher.restore).not.toHaveBeenCalled()
      expect(restTrasher.trash).not.toHaveBeenCalled()
      expect(restTrasher.trashCulled).not.toHaveBeenCalled()
    })
  })

  it('passes on an error that is not the request being malformed', async () => {
    immich.listAlbums.mockRejectedValue(new Error('broken'))

    await expect(send('GET', '/api/albums')).rejects.toThrow('broken')
  })

  it.each([
    ['GET', '/api/users'],
    ['DELETE', '/api/albums'],
  ])('returns null when no route matches %s %s', async (method, path) => {
    expect(await send(method, path)).toBeNull()
  })
})

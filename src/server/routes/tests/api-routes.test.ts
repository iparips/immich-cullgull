// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoIdRepository } from '../../../photo-ids'
import { aPhoto } from '../../../testUtils/a-photo'
import { ApiRoutes } from '../api-routes'
import { MoveUndoer } from '../../moves/move-undoer'
import { PhotoArchiver } from '../../moves/photo-archiver'
import { PhotoTrasher } from '../../moves/photo-trasher'
import { PhotoMover } from '../../moves/photo-mover'
import { aFakeAlbumAdder, aFakeImmich, aFakeWeeklyPicksReader } from '../../tests/fakes'
import type { WeeklyPicksReader } from '../../weekly-picks/weekly-picks-reader'

const ALBUM = '11111111-1111-4111-8111-111111111111'
const PHOTO = '22222222-2222-4222-8222-222222222222'
const OTHER = '33333333-3333-4333-8333-333333333333'

function buildMoveServices(immich: ReturnType<typeof aFakeImmich>) {
  const { markRepository, archiveRepository } = immich
  const trasher = new PhotoTrasher(immich.assetTrasher, immich.albumReader)
  const archiver = new PhotoArchiver(archiveRepository, markRepository)
  return {
    photoMover: new PhotoMover(trasher, markRepository, archiveRepository, archiver),
    moveUndoer: new MoveUndoer(trasher, markRepository, archiver),
  }
}

describe('ApiRoutes', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let lookedAtRepository: PhotoIdRepository
  let photoMover: PhotoMover
  let moveUndoer: MoveUndoer
  let weeklyPicksReader: WeeklyPicksReader | null
  let routes: ApiRoutes

  const buildRoutes = () =>
    new ApiRoutes({
      ...{ ...immich, lookedAtRepository, photoMover, moveUndoer, weeklyPicksReader },
      ...aFakeAlbumAdder(),
      fullSizePixelBudget: 9,
    })
  const send = (method: string, path: string, body?: unknown) =>
    routes.handle(
      new Request(`http://localhost:2285${path}`, { method, body: JSON.stringify(body) }),
    )

  beforeEach(() => {
    immich = aFakeImmich()
    lookedAtRepository = new PhotoIdRepository('/nowhere')
    vi.spyOn(lookedAtRepository, 'readAll').mockResolvedValue(new Set())
    vi.spyOn(lookedAtRepository, 'add').mockResolvedValue()
    ;({ photoMover, moveUndoer } = buildMoveServices(immich))
    weeklyPicksReader = aFakeWeeklyPicksReader(immich.imageReader)
    vi.spyOn(photoMover, 'applyMarks')
    vi.spyOn(photoMover, 'archive')
    vi.spyOn(moveUndoer, 'undo').mockResolvedValue()
    routes = buildRoutes()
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

    it("returns an album's photos, marks, looked-at IDs, trash state, pixel budget and that there is a Mistral key", async () => {
      const photo = aPhoto({ id: PHOTO })
      immich.readPhotos.mockResolvedValue([photo])
      const marks = { pickedIds: ['p'], culledIds: ['c'], toArchiveIds: ['t'] }
      immich.readMarks.mockResolvedValue(marks)
      vi.mocked(lookedAtRepository.readAll).mockResolvedValue(new Set([PHOTO, OTHER]))

      const response = await send('GET', `/api/albums/${ALBUM}`)

      expect(immich.readPhotos).toHaveBeenCalledWith(ALBUM)
      expect(await response?.json()).toEqual({
        photos: [photo],
        ...marks,
        lookedAtIds: [PHOTO],
        isTrashOn: true,
        hasMistralKey: true,
        fullSizePixelBudget: 9,
      })
    })

    it('says there is no Mistral key when nothing can read screenshots', async () => {
      weeklyPicksReader = null
      routes = buildRoutes()

      const response = await send('GET', `/api/albums/${ALBUM}`)

      expect(await response?.json()).toMatchObject({ hasMistralKey: false })
    })

    it('reads the timeline', async () => {
      await send('GET', '/api/albums/timeline')

      expect(immich.readPhotos).toHaveBeenCalledWith('timeline')
    })

    it('returns the other albums by photo', async () => {
      immich.readOtherAlbums.mockResolvedValue({ [PHOTO]: [{ id: ALBUM, name: 'Photo Frame' }] })

      const response = await send('GET', `/api/albums/${ALBUM}/other-albums`)

      expect(immich.readOtherAlbums).toHaveBeenCalledWith(ALBUM)
      expect(await response?.json()).toEqual({ [PHOTO]: [{ id: ALBUM, name: 'Photo Frame' }] })
    })
  })

  describe('changes', () => {
    it.each(['picked', 'culled', 'to-archive', 'none'])('marks a photo %s', async (mark) => {
      const response = await send('PUT', `/api/marks/${PHOTO}`, { mark })

      expect(immich.setMark).toHaveBeenCalledWith(PHOTO, mark)
      expect(response?.status).toBe(204)
    })

    it.each([true, false])('makes a photo a favourite: %s', async (isFavourite) => {
      const response = await send('PUT', `/api/favourites/${PHOTO}`, { isFavourite })

      expect(immich.setFavourite).toHaveBeenCalledWith(PHOTO, isFavourite)
      expect(response?.status).toBe(204)
    })

    it('adds the looked-at IDs', async () => {
      const response = await send('POST', '/api/looked-at', { photoIds: [PHOTO] })

      expect(lookedAtRepository.add).toHaveBeenCalledWith([PHOTO])
      expect(response?.status).toBe(204)
    })

    it.each([
      ['as sent', { trashesUnpicked: true }, true],
      ['as only the culled when an older page leaves it out', {}, false],
    ])('passes on apply-marks, with trashesUnpicked %s', async (_, sent, trashesUnpicked) => {
      const outcome = { trashedIds: [PHOTO], archivedIds: [], keptIds: [], failure: null }
      vi.mocked(photoMover.applyMarks).mockResolvedValue(outcome)
      const request = { trashIds: [PHOTO], archiveIds: [ALBUM], keeperIds: [OTHER] }

      const response = await send('POST', `/api/albums/${ALBUM}/apply-marks`, {
        ...request,
        ...sent,
      })

      expect(photoMover.applyMarks).toHaveBeenCalledWith(ALBUM, { ...request, trashesUnpicked })
      expect(await response?.json()).toEqual(outcome)
    })
  })

  it('passes on the photos from archive, and returns the outcome', async () => {
    const outcome = { trashedIds: [], archivedIds: [PHOTO], keptIds: [], failure: null }
    vi.mocked(photoMover.archive).mockResolvedValue(outcome)

    const response = await send('POST', `/api/albums/${ALBUM}/archive`, { photoIds: [PHOTO] })

    expect(photoMover.archive).toHaveBeenCalledWith(ALBUM, [PHOTO])
    expect(await response?.json()).toEqual(outcome)
  })

  it('undoes the move given', async () => {
    const request = {
      trashedIds: [PHOTO],
      archivedIds: [OTHER, ALBUM],
      culledIds: [OTHER],
      toArchiveIds: [ALBUM],
    }

    const response = await send('POST', '/api/undo', request)

    expect(moveUndoer.undo).toHaveBeenCalledWith(request)
    expect(response?.status).toBe(204)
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
      ['PUT', `/api/marks/${PHOTO}`, { mark: 'archived' }],
      ['PUT', '/api/favourites/not-a-uuid', { isFavourite: true }],
      ['PUT', `/api/favourites/${PHOTO}`, { isFavourite: 'yes' }],
      ['POST', '/api/looked-at', { photoIds: ['not-a-uuid'] }],
      [
        'POST',
        `/api/albums/${ALBUM}/apply-marks`,
        { trashIds: [7], archiveIds: [], keeperIds: [] },
      ],
      [
        'POST',
        `/api/albums/${ALBUM}/apply-marks`,
        { trashIds: [], archiveIds: [7], keeperIds: [] },
      ],
      [
        'POST',
        `/api/albums/${ALBUM}/apply-marks`,
        { trashIds: [], archiveIds: [], keeperIds: [7] },
      ],
      ['POST', `/api/albums/${ALBUM}/apply-marks`, { trashIds: [PHOTO], keeperIds: [] }],
      ['POST', '/api/looked-at', undefined],
      ['POST', `/api/albums/${ALBUM}/archive`, { photoIds: [7] }],
      ['POST', '/api/undo', { trashedIds: [PHOTO], archivedIds: [], culledIds: [] }],
    ])('answers 400 and calls nothing for %s %s %j', async (method, path, body) => {
      const response = await send(method, path, body)

      expect(response?.status).toBe(400)
      expect(immich.readPhotos).not.toHaveBeenCalled()
      expect(immich.setMark).not.toHaveBeenCalled()
      expect(immich.setFavourite).not.toHaveBeenCalled()
      expect(lookedAtRepository.add).not.toHaveBeenCalled()
      expect(moveUndoer.undo).not.toHaveBeenCalled()
      expect(photoMover.applyMarks).not.toHaveBeenCalled()
      expect(photoMover.archive).not.toHaveBeenCalled()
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

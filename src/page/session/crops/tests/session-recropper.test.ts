import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { AlbumContents } from '../../../../wire/models/album-contents'
import type { CropOutcome } from '../../../../wire/models/crops/crop-requests'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'

const FIRST = { centreX: 500, centreY: 400, width: 300, height: 200, tilt: 2 }
const SECOND = { ...FIRST, tilt: 3 }
const [OPEN, TREES, PRINTS] = [
  { id: 'album-1', name: 'Coast' },
  { id: 'album-2', name: 'Trees' },
  { id: 'album-3', name: 'Prints' },
]
const [A, B] = ['a', 'b'].map((id) => aPhoto({ id }))
const ALBUM: AlbumContents = {
  ...{ photos: [A, B], pickedIds: [], culledIds: [], lookedAtIds: [] },
  ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
}

const anOutcome = (id: string): CropOutcome => {
  const albums = [OPEN, TREES]
  const original = { photoId: 'a', albums, isFavourite: false, mark: 'none' as const }
  const photo = { ...A, id, fileName: `${id}.jpg` }
  return { photo, undo: { kind: 'replacement', original }, failure: null }
}

describe('SessionRecropper', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const openAndCrop = async (album = ALBUM) => {
    fake.readAlbum.mockResolvedValue(album)
    const keepSession = (changed: CullSession) => {
      session = changed
    }
    const { signal } = new AbortController()
    await CullSessionFactory.open(fake.api, OPEN.id, keepSession, signal)
    await session.saveCrop('a', FIRST)
  }
  const getIds = () => session.state.album.photos.map(({ id }) => id).toSorted()

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({ a: [TREES] })
    fake.setMark.mockResolvedValue()
    fake.setFavourite.mockResolvedValue()
    fake.saveCrop.mockResolvedValueOnce(anOutcome('y')).mockResolvedValueOnce(anOutcome('z'))
    fake.undoCrop.mockResolvedValue({ photo: A, failure: null })
  })

  it('undoes the earlier crop, and crops the original in its place', async () => {
    await openAndCrop()

    await session.saveCrop('y', SECOND)

    expect(fake.undoCrop.mock.calls).toEqual([['y', anOutcome('y').undo]])
    expect(fake.saveCrop.mock.calls[1]).toEqual(['a', { frame: SECOND, mark: 'none' }])
    expect(getIds()).toEqual(['b', 'z'])
    expect(session.replacedPhotos.find('y')).toBe('z')
    expect(session.message).toBe("Saved as z.jpg. The original is in Immich's archive.")
    expect(session.isMoving).toBe(false)
  })

  it('keeps the mark, the favourite and the albums given to the photo since', async () => {
    await openAndCrop()
    await session.toggleFavourite('y')
    fake.addToAlbum.mockResolvedValue({
      ...{ albumId: PRINTS.id, inAlbumIds: ['y'], addedCount: 1, alreadyInCount: 0 },
      ...{ refusals: [], rememberFailure: null },
    })
    await session.addToAlbum(['y'], PRINTS)

    await session.saveCrop('y', SECOND)

    const [[, request]] = fake.undoCrop.mock.calls
    expect(request).toMatchObject({
      original: { albums: [OPEN, TREES, PRINTS], isFavourite: true, mark: 'picked' },
    })
    expect(fake.saveCrop.mock.calls[1][1].mark).toBe('picked')
    expect(session.state.album.pickedIds).toEqual(new Set(['z']))
  })

  it('undoes one step, back to the original', async () => {
    await openAndCrop()
    await session.saveCrop('y', SECOND)

    await session.undo()

    expect(fake.undoCrop.mock.calls[1][0]).toBe('z')
    expect(getIds()).toEqual(['a', 'b'])
    expect(session.history.findLast(session.state.album)).toBeNull()
  })

  it('shows the original, and says so, when the new crop is refused', async () => {
    fake.saveCrop.mockReset().mockResolvedValueOnce(anOutcome('y'))
    fake.saveCrop.mockRejectedValue(new Error('Immich said no.'))
    await openAndCrop()

    await session.saveCrop('y', SECOND)

    expect(getIds()).toEqual(['a', 'b'])
    expect(session.message).toBe(
      'Immich said no. The earlier crop was undone first, so this is the original.',
    )
    expect(session.isMoving).toBe(false)
  })

  it('adds what undoing the earlier crop left undone', async () => {
    fake.undoCrop.mockResolvedValue({ photo: A, failure: 'Not all of it.' })
    await openAndCrop()

    await session.saveCrop('y', SECOND)

    expect(session.message).toMatch(/^Saved as z.jpg.* Not all of it.$/)
  })

  it('reads the album again when the earlier crop cannot be undone', async () => {
    fake.undoCrop.mockRejectedValue(new Error('Immich said no.'))
    await openAndCrop()
    fake.readAlbum.mockClear()

    await session.saveCrop('y', SECOND)

    expect(session.message).toBe('The earlier crop could not be replaced. Immich said no.')
    expect(fake.readAlbum).toHaveBeenCalledOnce()
    expect(fake.saveCrop).toHaveBeenCalledOnce()
    expect(session.isMoving).toBe(false)
  })

  it("crops the new photo itself while Immich's trash is off", async () => {
    await openAndCrop({ ...ALBUM, isTrashOn: false })

    await session.saveCrop('y', SECOND)

    expect(fake.undoCrop).not.toHaveBeenCalled()
    expect(fake.saveCrop.mock.calls[1][0]).toBe('y')
  })
})

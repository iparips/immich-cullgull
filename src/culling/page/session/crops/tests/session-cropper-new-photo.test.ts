import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { AlbumContents } from '../../../../wire/models/album-contents'
import type { CropOutcome, ReplacedOriginal } from '../../../../wire/models/crops/crop-requests'
import { TIMELINE_ID } from '../../../../../shared/wire/models/timeline'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { UndoHistory } from '../../undo/undo-history'

const FRAME = { centreX: 500, centreY: 400, width: 300, height: 200, tilt: 2 }
const [OPEN, OTHER] = [
  { id: 'album-1', name: 'Coast' },
  { id: 'album-2', name: 'Trees' },
]
const [A, B] = ['a', 'b'].map((id) => aPhoto({ id }))
const NEW = { ...A, id: 'z', fileName: 'a-cropped.jpg' }
const SAVED_AS = "Saved as a-cropped.jpg. The original is in Immich's archive."
const ALBUM: AlbumContents = {
  ...{ photos: [A, B], pickedIds: ['a'], culledIds: [], lookedAtIds: [] },
  ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
}

const anOutcome = (fields: Partial<ReplacedOriginal> = {}): CropOutcome => {
  const original = { photoId: 'a', albums: [OPEN, OTHER], isFavourite: false, mark: 'picked' }
  const undo = { kind: 'replacement', original: { ...original, ...fields } as ReplacedOriginal }
  return { photo: NEW, undo: undo as CropOutcome['undo'], failure: null }
}

describe('SessionCropper, with a new photo', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const open = async (album = ALBUM, albumId = OPEN.id) => {
    fake.readAlbum.mockResolvedValue(album)
    const keepSession = (changed: CullSession) => {
      session = changed
    }
    await CullSessionFactory.open(fake.api, albumId, keepSession, new AbortController().signal)
  }
  const getIds = () => session.state.album.photos.map(({ id }) => id).toSorted()
  const describeLastStep = () => {
    const step = session.history.findLast(session.state.album)
    return step && UndoHistory.describe(step)
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({ a: [OTHER] })
    fake.setMark.mockResolvedValue()
    fake.saveCrop.mockResolvedValue(anOutcome())
  })

  describe('save', () => {
    it("takes the old one's place, with its pick, its group and its other albums", async () => {
      await open()
      session.update((state) => state.groupByHand(['a', 'b']))

      await session.saveCrop('a', FRAME)

      expect(getIds()).toEqual(['b', 'z'])
      expect(session.state.album.pickedIds).toEqual(new Set(['z']))
      expect(session.state.groups.map(({ photoIds }) => photoIds)).toEqual([['z', 'b']])
      expect(session.otherAlbums?.z).toEqual([OTHER])
      expect(session.replacedPhotos.find('a')).toBe('z')
      expect(session.message).toBe(SAVED_AS)
      expect(describeLastStep()).toBe('crop')
    })

    it('drops a cull', async () => {
      await open({ ...ALBUM, pickedIds: [], culledIds: ['a'] })

      await session.saveCrop('a', FRAME)

      expect(session.state.album.culledIds).toEqual(new Set())
    })

    it('adds what was left undone to the message', async () => {
      await open()
      fake.saveCrop.mockResolvedValue({ ...anOutcome(), failure: 'Not all of it.' })

      await session.saveCrop('a', FRAME)

      expect(session.message).toBe('Saved as a-cropped.jpg. Not all of it.')
    })

    it("takes the old one's place in the timeline, though it is in no album", async () => {
      fake.saveCrop.mockResolvedValue(anOutcome({ albums: [] }))
      await open(ALBUM, TIMELINE_ID)

      await session.saveCrop('a', FRAME)

      expect(getIds()).toEqual(['b', 'z'])
    })

    it('leaves an album that one may only view without either, and says why', async () => {
      fake.saveCrop.mockResolvedValue(anOutcome({ albums: [] }))
      await open()

      await session.saveCrop('a', FRAME)

      expect(getIds()).toEqual(['b'])
      expect(session.message).toBe(
        `${SAVED_AS} You may only view this album, so the new photo is not in it.`,
      )
    })
  })

  describe('undo', () => {
    const undone = { photo: A, failure: null }

    beforeEach(() => {
      fake.undoCrop.mockResolvedValue(undone)
    })

    it('shows the original in its place, with the mark and albums it had', async () => {
      await open()
      await session.saveCrop('a', FRAME)
      await session.toggleMark('z', 'picked')

      await session.undo()

      expect(fake.undoCrop.mock.calls).toEqual([['z', anOutcome().undo]])
      expect(getIds()).toEqual(['a', 'b'])
      expect(session.state.album.pickedIds).toEqual(new Set(['a']))
      expect(session.otherAlbums?.a).toEqual([OTHER])
      expect(session.replacedPhotos.find('z')).toBe('a')
      expect(session.message).toBe('Crop undone.')
    })

    it('brings back the cull before it as the next step to undo', async () => {
      fake.saveCrop.mockResolvedValue(anOutcome({ mark: 'culled' }))
      await open({ ...ALBUM, pickedIds: [] })
      await session.cull(['a'])
      await session.saveCrop('a', FRAME)

      await session.undo()

      expect(session.state.album.culledIds).toEqual(new Set(['a']))
      expect(describeLastStep()).toBe('cull of 1')
    })

    it('names an album that the original could not go back to', async () => {
      const failure = 'Crop undone, but these albums did not take the original back: Trees.'
      fake.undoCrop.mockResolvedValue({ ...undone, failure })
      await open()
      await session.saveCrop('a', FRAME)

      await session.undo()

      expect(session.message).toBe(failure)
    })

    it('reads the album again for a photo that left one that may only be viewed', async () => {
      fake.saveCrop.mockResolvedValue(anOutcome({ albums: [] }))
      await open()
      await session.saveCrop('a', FRAME)

      await session.undo()

      expect(fake.readAlbum).toHaveBeenCalledTimes(2)
      expect(getIds()).toEqual(['a', 'b'])
    })

    it('shows the original once when the album read since holds both', async () => {
      await open()
      await session.saveCrop('a', FRAME)
      fake.undoCrop.mockRejectedValueOnce(new Error('Immich said no'))
      fake.readAlbum.mockResolvedValue({ ...ALBUM, photos: [A, NEW, B] })
      await session.undo()

      await session.undo()

      expect(getIds()).toEqual(['a', 'b'])
    })
  })
})

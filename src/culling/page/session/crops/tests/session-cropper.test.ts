import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { AlbumContents } from '../../../../wire/models/album-contents'
import type { CropOutcome, CropUndoRequest } from '../../../../wire/models/crops/crop-requests'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { UndoHistory } from '../../undo/undo-history'

const FRAME = { centreX: 500, centreY: 400, width: 300, height: 200, tilt: 0 }
const UNDO: CropUndoRequest = { kind: 'edit', edits: [] }
const [A, B] = ['a', 'b'].map((id) => aPhoto({ id }))
const CROPPED_A = { ...A, width: 300, height: 200, isEdited: true, pictureVersion: 'v2' }
const SAVED: CropOutcome = { photo: CROPPED_A, undo: UNDO, failure: null }
const ALBUM: AlbumContents = {
  photos: [A, B],
  pickedIds: ['a'],
  culledIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

describe('SessionCropper', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession

  const describeLastStep = () => {
    const step = session.history.findLast(session.state.album)
    return step && UndoHistory.describe(step)
  }

  beforeEach(async () => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue(ALBUM)
    fake.readOtherAlbums.mockResolvedValue({})
    fake.saveCrop.mockResolvedValue(SAVED)
    const keepSession = (changed: CullSession) => {
      session = changed
    }
    const { signal } = new AbortController()
    await CullSessionFactory.open(fake.api, 'album-1', keepSession, signal)
  })

  describe('save', () => {
    it('shows the photo with its new size, keeps its mark, and adds a crop to undo', async () => {
      await session.saveCrop('a', FRAME)

      expect(fake.saveCrop.mock.calls).toEqual([['a', { frame: FRAME, mark: 'picked' }]])
      expect(session.state.album.photos).toEqual([CROPPED_A, B])
      expect(session.state.album.pickedIds).toEqual(new Set(['a']))
      expect(describeLastStep()).toBe('crop')
      expect(session.message).toBeNull()
      expect(session.isMoving).toBe(false)
    })

    it('says what was left undone', async () => {
      fake.saveCrop.mockResolvedValue({ ...SAVED, failure: 'Not redrawn yet.' })

      await session.saveCrop('a', FRAME)

      expect(session.message).toBe('Not redrawn yet.')
    })

    it('shows the reason, and changes neither the album nor the history, when refused', async () => {
      fake.saveCrop.mockRejectedValue(new Error('Immich said no'))

      await session.saveCrop('a', FRAME)

      expect(session.message).toBe('Immich said no')
      expect(session.state.album.photos).toEqual([A, B])
      expect(describeLastStep()).toBeNull()
      expect(session.isMoving).toBe(false)
    })

    it('ignores a second save, and holds off other changes, while it saves', async () => {
      const saving = Promise.withResolvers<CropOutcome>()
      fake.saveCrop.mockReturnValue(saving.promise)

      const saved = session.saveCrop('a', FRAME)
      await session.saveCrop('a', FRAME)
      await session.toggleMark('b', 'picked')
      saving.resolve(SAVED)
      await saved

      expect(fake.saveCrop).toHaveBeenCalledOnce()
      expect(fake.setMark).not.toHaveBeenCalled()
    })

    it('sends nothing while a pick is being saved', async () => {
      const picking = Promise.withResolvers<void>()
      fake.setMark.mockReturnValue(picking.promise)

      const picked = session.toggleMark('b', 'picked')
      await session.saveCrop('a', FRAME)
      picking.resolve()
      await picked

      expect(fake.saveCrop).not.toHaveBeenCalled()
    })
  })

  describe('undo', () => {
    beforeEach(async () => {
      fake.undoCrop.mockResolvedValue({ photo: A, failure: null })
      fake.setMark.mockResolvedValue()
      await session.saveCrop('a', FRAME)
      fake.readAlbum.mockClear()
    })

    it('shows the photo as it was, with the mark it has now', async () => {
      await session.toggleMark('a', 'picked')

      await session.undo()

      expect(fake.undoCrop.mock.calls).toEqual([['a', UNDO]])
      expect(session.state.album.photos).toEqual([A, B])
      expect(session.state.album.pickedIds).toEqual(new Set())
      expect(describeLastStep()).toBeNull()
      expect(session.message).toBe('Crop undone.')
      expect(fake.readAlbum).not.toHaveBeenCalled()
      expect(session.isMoving).toBe(false)
    })

    it('says what was left undone', async () => {
      const failure = 'Crop undone, but not redrawn.'
      fake.undoCrop.mockResolvedValue({ photo: A, failure })

      await session.undo()

      expect(session.message).toBe(failure)
    })

    it('says why, reads the album again, and leaves the crop to undo, when refused', async () => {
      fake.undoCrop.mockRejectedValue(new Error('Immich said no'))

      await session.undo()

      expect(session.message).toBe('The crop could not be undone. Immich said no')
      expect(fake.readAlbum).toHaveBeenCalledOnce()
      expect(describeLastStep()).toBe('crop')
      expect(session.isMoving).toBe(false)
    })

    it('reads the album again when it no longer holds the photo', async () => {
      session.update((state) => state.replaceAlbum(state.album.remove(['a'])))

      await session.undo()

      expect(fake.readAlbum).toHaveBeenCalledOnce()
      expect(session.state.album.photos).toEqual([A, B])
    })
  })
})

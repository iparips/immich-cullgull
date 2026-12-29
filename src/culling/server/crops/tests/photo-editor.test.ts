// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CropFrame, PhotoTurn } from '../../../cropping'
import { AssetReader, EditRepository } from '../../../immich'
import { ImmichRequestSender } from '../../../../shared/immich'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { PhotoEdit } from '../../../wire/models/crops/photo-edit'
import type { CropSource } from '../crop-source-reader'
import { PhotoEditor } from '../photo-editor'
import { RedrawWaiter } from '../redraw-waiter'
import { aCropDetails } from '../../../testUtils/a-crop-details'

const TURN: PhotoEdit = { action: 'rotate', parameters: { angle: 90 } }
const OLD_CROP: PhotoEdit = { action: 'crop', parameters: { x: 0, y: 0, width: 9, height: 9 } }

function aSource(edits: readonly PhotoEdit[]): CropSource {
  const wholeSize = { width: 4000, height: 3000 }
  return { details: aCropDetails(), wholeSize, edits, turn: PhotoTurn.build(edits) }
}

describe('PhotoEditor', () => {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const editRepository = new EditRepository(sender)
  const redrawWaiter = new RedrawWaiter(new AssetReader(sender))
  const replace = vi.spyOn(editRepository, 'replace')
  const run = vi.spyOn(redrawWaiter, 'run')
  const editor = new PhotoEditor(editRepository, redrawWaiter)
  const photo = aPhoto({ isEdited: true, width: 800, height: 600 })
  const answer = (isRedrawn: boolean) =>
    run.mockImplementation(async (_, sendFn) => {
      await sendFn()
      return { photo, isRedrawn }
    })

  beforeEach(() => {
    vi.resetAllMocks()
    replace.mockResolvedValue()
    answer(true)
  })

  describe('save', () => {
    const frame = CropFrame.fromArea({ x: 100, y: 200, width: 800, height: 600 })

    it('sends the crop alone for a photo without edits, which undoing goes back to', async () => {
      const outcome = await editor.save(aSource([]), frame)

      const parameters = { x: 100, y: 200, width: 800, height: 600 }
      expect(replace.mock.calls).toEqual([['photo-1', [{ action: 'crop', parameters }]]])
      expect(outcome).toEqual({ photo, undo: { kind: 'edit', edits: [] }, failure: null })
    })

    it('sends the new crop in pixels of the whole photo, then the turn it had', async () => {
      const outcome = await editor.save(aSource([OLD_CROP, TURN]), frame)

      const parameters = { x: 200, y: 2100, width: 600, height: 800 }
      expect(replace.mock.calls).toEqual([['photo-1', [{ action: 'crop', parameters }, TURN]]])
      expect(outcome.undo).toEqual({ kind: 'edit', edits: [OLD_CROP, TURN] })
    })

    it('sends the turn without a crop for a frame that covers the photo', async () => {
      const whole = CropFrame.cover({ width: 3000, height: 4000 })

      await editor.save(aSource([OLD_CROP, TURN]), whole)

      expect(replace.mock.calls).toEqual([['photo-1', [TURN]]])
    })

    it('says so when Immich has not redrawn the photo in time', async () => {
      answer(false)

      const { failure } = await editor.save(aSource([]), frame)

      expect(failure).toBe(
        'The crop is saved, but Immich has not redrawn the photo yet. Reload the page in a moment.',
      )
    })
  })

  describe('undo', () => {
    it('sends the earlier edits, and returns the photo', async () => {
      const undone = await editor.undo(aCropDetails(), [OLD_CROP])

      expect(replace.mock.calls).toEqual([['photo-1', [OLD_CROP]]])
      expect(undone).toEqual({ photo, failure: null })
    })

    it('says so when Immich has not redrawn the photo in time', async () => {
      answer(false)

      const { failure } = await editor.undo(aCropDetails(), [])

      expect(failure).toBe(
        'Crop undone, but Immich has not redrawn the photo yet. Reload the page in a moment.',
      )
    })
  })
})

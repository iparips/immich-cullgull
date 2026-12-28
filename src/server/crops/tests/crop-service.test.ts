// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CropFrame, PhotoTurn } from '../../../cropping'
import { AssetReader, EditRepository, ImmichRequestSender } from '../../../immich'
import { aPhoto } from '../../../testUtils/a-photo'
import type { CropOutcome } from '../../../wire/models/crops/crop-requests'
import type { PhotoEdit } from '../../../wire/models/crops/photo-edit'
import { CropService } from '../crop-service'
import { type CropSource, CropSourceReader } from '../crop-source-reader'
import { PhotoEditor } from '../photo-editor'
import { RedrawWaiter } from '../redraw-waiter'
import { aCropDetails } from './crop-details'

const TURN: PhotoEdit = { action: 'rotate', parameters: { angle: 90 } }
const CROP: PhotoEdit = { action: 'crop', parameters: { x: 0, y: 0, width: 400, height: 200 } }

function aSource(edits: readonly PhotoEdit[] = []): CropSource {
  const wholeSize = { width: 4000, height: 3000 }
  return { details: aCropDetails(), wholeSize, edits, turn: PhotoTurn.build(edits) }
}

describe('CropService', () => {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const [assetReader, editRepository] = [new AssetReader(sender), new EditRepository(sender)]
  const sourceReader = new CropSourceReader(assetReader, editRepository)
  const editor = new PhotoEditor(editRepository, new RedrawWaiter(assetReader))
  const readSource = vi.spyOn(sourceReader, 'read')
  const saveEdit = vi.spyOn(editor, 'save')
  const undoEdit = vi.spyOn(editor, 'undo')
  const service = new CropService(sourceReader, editor)

  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('readStart', () => {
    it('gives the size after the turn, and no frame for a photo without a crop', async () => {
      readSource.mockResolvedValue(aSource([TURN]))

      expect(await service.readStart('photo-1')).toEqual({
        size: { width: 3000, height: 4000 },
        turn: { isMirrored: false, degrees: 90 },
        savedFrame: null,
        isLivePhoto: false,
      })
    })

    it('gives the saved crop as a frame of the turned photo', async () => {
      readSource.mockResolvedValue(aSource([CROP, TURN]))

      const { savedFrame } = await service.readStart('photo-1')

      expect(savedFrame).toEqual(CropFrame.fromArea({ x: 2800, y: 0, width: 200, height: 400 }))
    })
  })

  describe('save', () => {
    const outcome: CropOutcome = {
      photo: aPhoto(),
      undo: { kind: 'edit', edits: [] },
      failure: null,
    }

    it('saves an edit, with its frame fitted inside the photo', async () => {
      const source = aSource()
      readSource.mockResolvedValue(source)
      saveEdit.mockResolvedValue(outcome)
      const frame = { centreX: 0, centreY: 1500, width: 400, height: 300, tilt: 0 }

      const saved = await service.save('photo-1', { frame, mark: 'none' })

      const fitted = new CropFrame(200, 1500, { width: 400, height: 300 }, 0)
      expect(saveEdit.mock.calls).toEqual([[source, fitted]])
      expect(saved).toBe(outcome)
    })
  })

  describe('undo', () => {
    it('gives an edit back what the photo had', async () => {
      const source = aSource()
      const undone = { photo: aPhoto(), failure: null }
      readSource.mockResolvedValue(source)
      undoEdit.mockResolvedValue(undone)

      const answer = await service.undo('photo-1', { kind: 'edit', edits: [CROP] })

      expect(undoEdit.mock.calls).toEqual([[source.details, [CROP]]])
      expect(answer).toBe(undone)
    })
  })
})

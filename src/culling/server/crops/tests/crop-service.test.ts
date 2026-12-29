// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CropFrame, PhotoTurn } from '../../../cropping'
import { AssetReader, EditRepository } from '../../../immich'
import { ImmichRequestSender } from '../../../../shared/immich'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { CropOutcome } from '../../../wire/models/crops/crop-requests'
import type { PhotoEdit } from '../../../wire/models/crops/photo-edit'
import { CropService } from '../crop-service'
import { type CropSource, CropSourceReader } from '../crop-source-reader'
import { PhotoEditor } from '../photo-editor'
import { PhotoReplacer } from '../replacing/photo-replacer'
import { aFakeReplacingImmich, buildReplacerParts } from '../replacing/tests/fakes'
import { RedrawWaiter } from '../redraw-waiter'
import { aCropDetails } from '../../../testUtils/a-crop-details'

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
  const { maker, newPhotos, copier, retirer } = buildReplacerParts(aFakeReplacingImmich())
  const replacer = new PhotoReplacer(maker, newPhotos, copier, retirer)
  const savePhoto = vi.spyOn(replacer, 'save')
  const undoReplacement = vi.spyOn(replacer, 'undo')
  const service = new CropService(sourceReader, editor, replacer)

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
      expect(savePhoto).not.toHaveBeenCalled()
      expect(saved).toBe(outcome)
    })

    it.each([
      ['a tilted crop', false, 2],
      ['a crop of a live photo', true, 0],
    ])('replaces the photo for %s', async (_, isLivePhoto, tilt) => {
      const source = { ...aSource(), details: aCropDetails({ isLivePhoto }) }
      readSource.mockResolvedValue(source)
      savePhoto.mockResolvedValue(outcome)
      const frame = { centreX: 2000, centreY: 1500, width: 400, height: 300, tilt }

      const saved = await service.save('photo-1', { frame, mark: 'picked' })

      expect(savePhoto.mock.calls).toEqual([[source, CropFrame.from(frame), 'picked']])
      expect(saveEdit).not.toHaveBeenCalled()
      expect(saved).toBe(outcome)
    })
  })

  describe('undo', () => {
    it('gives a replaced photo back its place', async () => {
      const undone = { photo: aPhoto(), failure: null }
      const original = { photoId: 'photo-1', albums: [], isFavourite: false, mark: 'none' } as const
      undoReplacement.mockResolvedValue(undone)

      const answer = await service.undo('photo-2', { kind: 'replacement', original })

      expect(undoReplacement.mock.calls).toEqual([['photo-2', original]])
      expect(answer).toBe(undone)
    })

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

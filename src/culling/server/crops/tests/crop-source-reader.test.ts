// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoTurn } from '../../../cropping'
import { AssetReader, EditRepository } from '../../../immich'
import { ImmichRequestSender } from '../../../../shared/immich'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { PhotoEdit } from '../../../wire/models/crops/photo-edit'
import { CropRefusal } from '../crop-refusal'
import { CropSourceReader } from '../crop-source-reader'
import { aCropDetails } from '../../../testUtils/a-crop-details'

describe('CropSourceReader', () => {
  describe('read', () => {
    const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
    const assetReader = new AssetReader(sender)
    const editRepository = new EditRepository(sender)
    const readAsset = vi.spyOn(assetReader, 'read')
    const readEdits = vi.spyOn(editRepository, 'read')
    const reader = new CropSourceReader(assetReader, editRepository)

    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('gives an unedited photo no edits, and asks Immich for none', async () => {
      const details = aCropDetails()
      readAsset.mockResolvedValue(details)

      const source = await reader.read('photo-1')

      expect(readAsset.mock.calls).toEqual([['photo-1']])
      expect(readEdits).not.toHaveBeenCalled()
      expect(source).toEqual({
        details,
        wholeSize: { width: 4000, height: 3000 },
        edits: [],
        turn: new PhotoTurn(false, 0),
      })
    })

    it('gives an edited photo its edits, and their turn', async () => {
      const edits: PhotoEdit[] = [{ action: 'rotate', parameters: { angle: 90 } }]
      readAsset.mockResolvedValue(aCropDetails({ photo: aPhoto({ isEdited: true }) }))
      readEdits.mockResolvedValue(edits)

      const source = await reader.read('photo-1')

      expect(readEdits.mock.calls).toEqual([['photo-1']])
      expect(source).toMatchObject({ edits, turn: new PhotoTurn(false, 90) })
    })

    it.each([
      [{ isTrashed: true }, "This photo is in Immich's trash."],
      [{ isUncroppable: true }, 'This page cannot crop an animation or a 360 degree photo.'],
      [{ wholeSize: null }, "Immich does not know this photo's size, so it cannot be cropped."],
    ])('refuses a photo with %j', async (fields, message) => {
      readAsset.mockResolvedValue(aCropDetails(fields))

      await expect(reader.read('photo-1')).rejects.toThrow(new CropRefusal(message))
    })
  })
})

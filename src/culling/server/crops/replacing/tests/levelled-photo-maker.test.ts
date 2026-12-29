// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LevelledFile } from '../../../../levelling'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { CropRefusal } from '../../crop-refusal'
import { LevelledPhotoMaker } from '../levelled-photo-maker'
import { A_FRAME, aCropSource, aFakeReplacingImmich } from './fakes'

describe('LevelledPhotoMaker', () => {
  describe('make', () => {
    const makeFile = vi.spyOn(LevelledFile, 'make')
    const source = aCropSource({ photo: aPhoto({ id: 'photo-1', isEdited: true }) })
    let fake: ReturnType<typeof aFakeReplacingImmich>
    const make = () => new LevelledPhotoMaker(fake.wholePictureReader).make(source, A_FRAME)

    beforeEach(() => {
      makeFile.mockReset()
      fake = aFakeReplacingImmich()
    })

    it("returns the file made of the whole picture, without this page's tags", async () => {
      const file = { fileName: 'a-cropped.jpg', jpeg: new Uint8Array([1]) }
      const picture = new ArrayBuffer(4)
      fake.readWholePicture.mockResolvedValue(picture)
      makeFile.mockResolvedValue(file)

      const made = await make()

      const { details, wholeSize, turn } = source
      expect(fake.readWholePicture.mock.calls).toEqual([['photo-1', true]])
      expect(makeFile.mock.calls).toEqual([
        [details, { picture, wholeSize, turn, frame: A_FRAME }, ['pick', 'to-be-deleted']],
      ])
      expect(made).toBe(file)
    })

    it('names the setting, and makes no file, when Immich has no full-size picture', async () => {
      fake.readWholePicture.mockResolvedValue(null)

      const error = await make().catch((reason: unknown) => reason)

      expect(error).toBeInstanceOf(CropRefusal)
      expect((error as Error).message).toContain('"Enable full-size image generation"')
      expect(makeFile).not.toHaveBeenCalled()
    })
  })
})

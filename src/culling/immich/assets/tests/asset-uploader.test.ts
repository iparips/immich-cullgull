// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { aFakeSender } from '../../../../shared/testUtils/fake-immich'
import { AssetUploader } from '../asset-uploader'

const ASSET = {
  fileName: 'IMG_0001-cropped.jpg',
  jpeg: new Uint8Array([1, 2, 3]),
  takenAt: '2026-05-01T10:00:00.000Z',
  isFavourite: true,
}

describe('AssetUploader', () => {
  describe('upload', () => {
    let fake: ReturnType<typeof aFakeSender>
    const upload = () => new AssetUploader(fake.sender).upload(ASSET)

    beforeEach(() => {
      fake = aFakeSender()
    })

    it('sends the file under its name, with its dates and favourite, and returns its ID', async () => {
      fake.sendForm.mockResolvedValue({ id: 'photo-2', status: 'created' })

      const id = await upload()

      const [[path, form]] = fake.sendForm.mock.calls
      const { assetData, ...fields } = Object.fromEntries(form)
      const file = assetData as File
      expect(path).toBe('/api/assets')
      expect([file.name, file.type]).toEqual([ASSET.fileName, 'image/jpeg'])
      expect(new Uint8Array(await file.arrayBuffer())).toEqual(ASSET.jpeg)
      expect(fields).toEqual({
        fileCreatedAt: ASSET.takenAt,
        fileModifiedAt: ASSET.takenAt,
        isFavorite: 'true',
      })
      expect(id).toBe('photo-2')
    })

    it('throws when Immich calls it a duplicate, since the ID is of another photo', async () => {
      fake.sendForm.mockResolvedValue({ id: 'photo-9', status: 'duplicate' })

      await expect(upload()).rejects.toThrow('Immich took the new photo for one it already has.')
    })

    it('names the permission that is missing', async () => {
      fake.sendForm.mockRejectedValue(new ImmichError('Immich answered 403', 403))

      await expect(upload()).rejects.toThrow('The API key lacks asset.upload.')
    })
  })
})

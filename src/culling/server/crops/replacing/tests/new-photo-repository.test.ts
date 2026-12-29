// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../../../shared/immich'
import { aCropDetails } from '../../../../testUtils/a-crop-details'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { CropRefusal } from '../../crop-refusal'
import { NewPhotoRepository } from '../new-photo-repository'
import { aFakeReplacingImmich } from './fakes'

const LEFT = 'a-cropped.jpg was uploaded and is still in Immich.'

describe('NewPhotoRepository', () => {
  let fake: ReturnType<typeof aFakeReplacingImmich>
  let repository: NewPhotoRepository

  beforeEach(() => {
    vi.useFakeTimers()
    fake = aFakeReplacingImmich()
    const { assetUploader, assetReader, assetTrasher } = fake
    repository = new NewPhotoRepository(assetUploader, assetReader, assetTrasher)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('upload', () => {
    it("uploads the file with the original's date and favourite", async () => {
      const file = { fileName: 'a-cropped.jpg', jpeg: new Uint8Array([1]) }
      const photo = aPhoto({ takenAt: '2026-05-01T10:00:00.000Z', isFavourite: true })

      const id = await repository.upload(file, aCropDetails({ photo }))

      const asset = { ...file, takenAt: '2026-05-01T10:00:00.000Z', isFavourite: true }
      expect(fake.upload.mock.calls).toEqual([[asset]])
      expect(id).toBe('photo-2')
    })
  })

  describe('waitUntilRead', () => {
    const wait = async () => {
      const waiting = repository
        .waitUntilRead('photo-2', aCropDetails({ ownerId: 'user-1' }))
        .catch((error: unknown) => error)
      await vi.runAllTimersAsync()
      return waiting
    }

    it('returns the details once Immich is ready', async () => {
      const ready = aCropDetails({ isReady: true, ownerId: 'user-1' })
      fake.readAsset.mockResolvedValueOnce(aCropDetails({ isReady: false }))
      fake.readAsset.mockResolvedValue(ready)

      expect(await wait()).toBe(ready)
      expect(fake.readAsset.mock.calls).toEqual([['photo-2'], ['photo-2']])
    })

    it('says so when Immich is not ready in time', async () => {
      fake.readAsset.mockResolvedValue(aCropDetails({ isReady: false }))

      expect(await wait()).toEqual(
        new CropRefusal(
          'Immich has not finished reading the new photo, so the original is unchanged. Try again in a moment.',
        ),
      )
    })

    it("refuses another owner than the original's", async () => {
      fake.readAsset.mockResolvedValue(aCropDetails({ ownerId: 'user-2' }))

      expect(await wait()).toEqual(
        new CropRefusal('This photo belongs to someone else, so it cannot be replaced.'),
      )
    })
  })

  describe('discard', () => {
    it('trashes the photo, and adds nothing to the message', async () => {
      expect(await repository.discard('photo-2', 'a-cropped.jpg')).toBe('')
      expect(fake.trash.mock.calls).toEqual([[['photo-2']]])
    })

    it('trashes nothing, and names the photo, when the trash is off', async () => {
      fake.isTrashOn.mockResolvedValue(false)

      expect(await repository.discard('photo-2', 'a-cropped.jpg')).toBe(LEFT)
      expect(fake.trash).not.toHaveBeenCalled()
    })

    it('names the photo when Immich refuses', async () => {
      fake.trash.mockRejectedValue(new ImmichError('Immich answered 403', 403))

      expect(await repository.discard('photo-2', 'a-cropped.jpg')).toBe(LEFT)
    })
  })

  describe('requireTrash', () => {
    it('throws when the trash is off', async () => {
      fake.isTrashOn.mockResolvedValue(false)

      await expect(repository.requireTrash()).rejects.toEqual(
        new CropRefusal("Immich's trash is turned off, so the crop was not undone."),
      )
    })
  })

  describe('trash', () => {
    it('trashes the photo', async () => {
      await repository.trash('photo-2')

      expect(fake.trash.mock.calls).toEqual([[['photo-2']]])
    })
  })

  describe('read', () => {
    it('returns the photo of the details', async () => {
      const photo = aPhoto({ id: 'photo-1' })
      fake.readAsset.mockResolvedValue(aCropDetails({ photo }))

      expect(await repository.read('photo-1')).toBe(photo)
    })
  })
})

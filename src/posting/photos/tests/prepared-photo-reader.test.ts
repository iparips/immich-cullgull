// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aFoundPhoto } from '../../testUtils/a-found-photo'
import type { PhotoPreparer } from '../photo-preparer'
import { PhotoRecipe } from '../photo-recipe'
import { PreparedPhotoReader } from '../prepared-photo-reader'
import type { PreparedPhotoRepository } from '../prepared-photo-repository'

describe('PreparedPhotoReader', () => {
  describe('read', () => {
    const preparer = { prepare: vi.fn<PhotoPreparer['prepare']>() }
    const repository = {
      read: vi.fn<PreparedPhotoRepository['read']>(),
      save: vi.fn<PreparedPhotoRepository['save']>(),
    }
    const reader = new PreparedPhotoReader(
      preparer as unknown as PhotoPreparer,
      repository as unknown as PreparedPhotoRepository,
    )
    const photo = aFoundPhoto()
    const key = PhotoRecipe.buildKey(photo, 1000)
    const picture = Buffer.from('a picture')

    beforeEach(() => {
      vi.resetAllMocks()
    })

    it('returns the file on disk and prepares nothing when there is one', async () => {
      repository.read.mockResolvedValue(picture)

      const bytes = await reader.read(photo, 1000)

      expect(repository.read).toHaveBeenCalledWith(key)
      expect(preparer.prepare).not.toHaveBeenCalled()
      expect(bytes).toBe(picture)
    })

    it('prepares, saves and returns it when there is no file', async () => {
      repository.read.mockResolvedValue(null)
      preparer.prepare.mockResolvedValue(picture)

      const bytes = await reader.read(photo, 1000)

      expect(preparer.prepare).toHaveBeenCalledWith(photo, 1000)
      expect(repository.save).toHaveBeenCalledWith(key, picture)
      expect(bytes).toBe(picture)
    })

    it('prepares two at a time', async () => {
      const first = Promise.withResolvers<Buffer>()
      repository.read.mockResolvedValue(null)
      preparer.prepare.mockResolvedValue(picture).mockReturnValueOnce(first.promise)
      preparer.prepare.mockReturnValueOnce(new Promise(() => {}))
      const [firstRead] = ['a', 'b', 'c'].map((assetId) =>
        reader.read(aFoundPhoto({ assetId }), 1000),
      )
      await vi.waitFor(() => expect(preparer.prepare).toHaveBeenCalledTimes(2))
      await new Promise((resolveFn) => setTimeout(resolveFn))
      expect(preparer.prepare).toHaveBeenCalledTimes(2)

      first.resolve(picture)
      await firstRead

      await vi.waitFor(() => expect(preparer.prepare).toHaveBeenCalledTimes(3))
    })
  })
})

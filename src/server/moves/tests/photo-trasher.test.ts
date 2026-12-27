// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { aFakeImmich } from '../../tests/fakes'
import { MoveRefusal } from '../move-refusal'
import { MovedPhotos } from '../moved-photos'
import { PhotoTrasher } from '../photo-trasher'

describe('PhotoTrasher', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let photoTrasher: PhotoTrasher

  beforeEach(() => {
    immich = aFakeImmich()
    photoTrasher = new PhotoTrasher(immich.assetTrasher, immich.albumReader)
  })

  describe('trash', () => {
    it("throws MoveRefusal and sends nothing when Immich's trash is off", async () => {
      immich.isTrashOn.mockResolvedValue(false)

      await expect(photoTrasher.trash('album-1', ['a'])).rejects.toEqual(
        new MoveRefusal("Nothing was moved: Immich's trash is turned off."),
      )
      expect(immich.trash).not.toHaveBeenCalled()
    })

    it('reports the photos gone from the album as moved when a batch is refused', async () => {
      immich.trash.mockRejectedValue(new Error('Immich said no'))
      immich.readPhotos.mockResolvedValue([aPhoto({ id: 'b' })])

      const moved = await photoTrasher.trash('album-1', ['a', 'b'])

      expect(immich.readPhotos).toHaveBeenCalledWith('album-1')
      expect(moved).toEqual(new MovedPhotos(['a'], 'Immich said no'))
    })

    it('asks Immich nothing when given no photos', async () => {
      const moved = await photoTrasher.trash('album-1', [])

      expect(immich.isTrashOn).not.toHaveBeenCalled()
      expect(immich.trash).not.toHaveBeenCalled()
      expect(moved).toEqual(new MovedPhotos([], null))
    })
  })

  it('restores in batches of up to 500 from restore', async () => {
    const restore = vi.spyOn(immich.assetTrasher, 'restore').mockResolvedValue()
    const photoIds = Array.from({ length: 700 }, (_, index) => `photo-${index}`)

    await photoTrasher.restore(photoIds)

    expect(restore.mock.calls).toEqual([[photoIds.slice(0, 500)], [photoIds.slice(500)]])
  })
})

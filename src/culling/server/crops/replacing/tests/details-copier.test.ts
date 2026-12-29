// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../../shared/immich'
import { aCropDetails } from '../../../../testUtils/a-crop-details'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { PhotoMark } from '../../../../wire/models/photo-mark'
import { CropRefusal } from '../../crop-refusal'
import { DetailsCopier } from '../details-copier'
import { aFakeReplacingImmich } from './fakes'

const [COAST, TREES] = [
  { id: 'album-1', name: 'Coast' },
  { id: 'album-2', name: 'Trees' },
]
const REFUSAL = new CropRefusal('Coast did not take the new photo, so the original is unchanged.')

describe('DetailsCopier', () => {
  describe('copy', () => {
    let fake: ReturnType<typeof aFakeReplacingImmich>
    const original = aCropDetails({ photo: aPhoto({ id: 'photo-1' }), ownerId: 'user-1' })
    const copy = (mark: PhotoMark = 'none') => {
      const { addableAlbumReader, albumWriter, markRepository, lookedAtRepository } = fake
      const copier = new DetailsCopier(
        addableAlbumReader,
        albumWriter,
        markRepository,
        lookedAtRepository,
      )
      return copier.copy(original, 'photo-2', mark)
    }

    beforeEach(() => {
      fake = aFakeReplacingImmich()
    })

    it('joins every album the user may add to, and returns them', async () => {
      fake.listAddableOf.mockResolvedValue([COAST, TREES])

      const albums = await copy()

      expect(fake.listAddableOf.mock.calls).toEqual([['photo-1', 'user-1']])
      expect(fake.addPhotos.mock.calls).toEqual([
        ['album-1', ['photo-2']],
        ['album-2', ['photo-2']],
      ])
      expect(albums).toEqual([COAST, TREES])
    })

    it('counts an album that has the photo already as joined', async () => {
      fake.listAddableOf.mockResolvedValue([COAST])
      fake.addPhotos.mockResolvedValue([{ id: 'photo-2', success: false, error: 'duplicate' }])

      expect(await copy()).toEqual([COAST])
    })

    it('throws, naming the album, when it refuses the photo', async () => {
      fake.listAddableOf.mockResolvedValue([COAST])
      fake.addPhotos.mockResolvedValue([{ id: 'photo-2', success: false, error: 'no_permission' }])

      await expect(copy()).rejects.toEqual(REFUSAL)
    })

    it('throws, naming the album, when it is gone', async () => {
      fake.listAddableOf.mockResolvedValue([COAST])
      fake.addPhotos.mockRejectedValue(new ImmichError('Immich answered 404', 404))

      await expect(copy()).rejects.toEqual(REFUSAL)
    })

    it('passes on any other failure of an album', async () => {
      const error = new ImmichError('The API key lacks albumAsset.create.', 403)
      fake.listAddableOf.mockResolvedValue([COAST])
      fake.addPhotos.mockRejectedValue(error)

      await expect(copy()).rejects.toBe(error)
    })

    it.each([
      ['picked', 'picked'],
      ['culled', 'none'],
      ['none', 'none'],
    ] as const)('marks the copy of a photo marked %s as %s', async (mark, copied) => {
      await copy(mark)

      expect(fake.setMark.mock.calls).toEqual([['photo-2', copied]])
    })

    it('marks the new photo looked at when the original is', async () => {
      fake.readLookedAt.mockResolvedValue(new Set(['photo-1']))

      await copy()

      expect(fake.addLookedAt.mock.calls).toEqual([[['photo-2']]])
    })

    it('leaves the new photo not looked at when the original is not', async () => {
      await copy()

      expect(fake.addLookedAt).not.toHaveBeenCalled()
    })
  })
})

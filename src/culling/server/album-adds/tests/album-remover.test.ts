// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { aFakeAlbumAdder } from '../../tests/fakes'

describe('AlbumRemover', () => {
  let fake: ReturnType<typeof aFakeAlbumAdder>

  beforeEach(() => {
    fake = aFakeAlbumAdder()
  })

  describe('remove', () => {
    const remove = () => fake.albumRemover.remove('album-1', ['a', 'b', 'c'])

    it('returns what became of each photo', async () => {
      fake.removePhotos.mockResolvedValue([
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'not_found' },
        { id: 'c', success: false, error: 'no_permission' },
      ])

      const outcome = await remove()

      expect(fake.removePhotos.mock.calls).toEqual([['album-1', ['a', 'b', 'c']]])
      expect(outcome).toEqual({
        albumId: 'album-1',
        changedIds: ['a'],
        unchangedIds: ['b'],
        refusals: [{ reason: 'no_permission', count: 1 }],
        failure: null,
      })
    })

    it('returns the message as the failure when Immich refuses the whole request', async () => {
      fake.removePhotos.mockRejectedValue(new ImmichError('Immich said no', 403))

      expect(await remove()).toEqual({
        albumId: 'album-1',
        changedIds: [],
        unchangedIds: [],
        refusals: [],
        failure: 'Immich said no',
      })
    })

    it.each([
      ['Immich does not answer', new ImmichError('Could not reach Immich', null)],
      ['the error did not come from Immich', new Error('broken')],
    ])('throws the same error when %s', async (_, error) => {
      fake.removePhotos.mockRejectedValue(error)

      await expect(remove()).rejects.toBe(error)
    })
  })

  describe('putBack', () => {
    const putBack = () => fake.albumRemover.putBack('album-1', ['a', 'b'])

    it('returns the photos added and those already in, and remembers no album', async () => {
      fake.addPhotos.mockResolvedValue([
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'duplicate' },
      ])

      const outcome = await putBack()

      expect(fake.addPhotos.mock.calls).toEqual([['album-1', ['a', 'b']]])
      expect(fake.addRecentAlbum).not.toHaveBeenCalled()
      expect(outcome).toEqual({
        albumId: 'album-1',
        changedIds: ['a'],
        unchangedIds: ['b'],
        refusals: [],
        failure: null,
      })
    })

    it('returns the message as the failure when Immich refuses the whole request', async () => {
      fake.addPhotos.mockRejectedValue(new ImmichError('Immich said no', 403))

      expect((await putBack()).failure).toBe('Immich said no')
    })
  })
})

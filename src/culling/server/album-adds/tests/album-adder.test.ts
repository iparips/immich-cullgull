// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { aFakeAlbumAdder } from '../../tests/fakes'

describe('AlbumAdder', () => {
  let fake: ReturnType<typeof aFakeAlbumAdder>

  beforeEach(() => {
    fake = aFakeAlbumAdder()
  })

  describe('addToAlbum', () => {
    const addToAlbum = () => fake.albumAdder.addToAlbum('album-1', ['a', 'b', 'c', 'd'])

    it('counts each kind of answer and remembers the album when some are added', async () => {
      fake.addPhotos.mockResolvedValue([
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'duplicate' },
        { id: 'c', success: false, error: 'no_permission' },
        { id: 'd', success: false, error: 'no_permission' },
      ])

      const outcome = await addToAlbum()

      expect(fake.addPhotos.mock.calls).toEqual([['album-1', ['a', 'b', 'c', 'd']]])
      expect(fake.addRecentAlbum.mock.calls).toEqual([['album-1']])
      expect(outcome).toEqual({
        albumId: 'album-1',
        inAlbumIds: ['a', 'b'],
        addedCount: 1,
        alreadyInCount: 1,
        refusals: [{ reason: 'no_permission', count: 2 }],
        rememberFailure: null,
      })
    })

    it('does not remember the album when every photo was in it already', async () => {
      fake.addPhotos.mockResolvedValue([{ id: 'a', success: false, error: 'duplicate' }])

      const outcome = await addToAlbum()

      expect(fake.addRecentAlbum).not.toHaveBeenCalled()
      expect(outcome.addedCount).toBe(0)
    })

    it('returns a reason of null when Immich gives none', async () => {
      fake.addPhotos.mockResolvedValue([{ id: 'a', success: false }])

      expect((await addToAlbum()).refusals).toEqual([{ reason: null, count: 1 }])
    })

    it('throws the same error and does not remember the album when the add fails', async () => {
      const error = new ImmichError('Immich said no', 403)
      fake.addPhotos.mockRejectedValue(error)

      await expect(addToAlbum()).rejects.toBe(error)
      expect(fake.addRecentAlbum).not.toHaveBeenCalled()
    })

    it('still returns the counts, with the cause, when the album cannot be remembered', async () => {
      fake.addPhotos.mockResolvedValue([{ id: 'a', success: true }])
      fake.addRecentAlbum.mockRejectedValue(new Error('disk full'))

      expect(await addToAlbum()).toEqual({
        albumId: 'album-1',
        inAlbumIds: ['a'],
        addedCount: 1,
        alreadyInCount: 0,
        refusals: [],
        rememberFailure: 'disk full',
      })
    })
  })

  describe('addToNewAlbum', () => {
    const addToNewAlbum = () => fake.albumAdder.addToNewAlbum('Beach', ['a', 'b'])

    it('returns the count and remembers the album when it holds every photo', async () => {
      fake.createAlbum.mockResolvedValue({ id: 'new', photoCount: 2 })

      const outcome = await addToNewAlbum()

      expect(fake.createAlbum.mock.calls).toEqual([['Beach', ['a', 'b']]])
      expect(fake.addRecentAlbum.mock.calls).toEqual([['new']])
      expect(outcome).toEqual({
        albumId: 'new',
        inAlbumIds: ['a', 'b'],
        addedCount: 2,
        alreadyInCount: 0,
        refusals: [],
        rememberFailure: null,
      })
    })

    it('counts a photo as refused without a reason when the album is one short', async () => {
      fake.createAlbum.mockResolvedValue({ id: 'new', photoCount: 1 })

      const outcome = await addToNewAlbum()

      expect(outcome.refusals).toEqual([{ reason: null, count: 1 }])
      expect(outcome.inAlbumIds).toEqual(['a', 'b'])
    })

    it('does not remember the album when it holds no photo', async () => {
      fake.createAlbum.mockResolvedValue({ id: 'new', photoCount: 0 })

      await addToNewAlbum()

      expect(fake.addRecentAlbum).not.toHaveBeenCalled()
    })

    it('throws the same error and remembers nothing when the album is not made', async () => {
      const error = new ImmichError('Immich said no', 403)
      fake.createAlbum.mockRejectedValue(error)

      await expect(addToNewAlbum()).rejects.toBe(error)
      expect(fake.addRecentAlbum).not.toHaveBeenCalled()
    })
  })
})

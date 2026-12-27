// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakeImmich } from '../../tests/fakes'
import { MovedPhotos } from '../moved-photos'
import { PhotoArchiver } from '../photo-archiver'

describe('PhotoArchiver', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let photoArchiver: PhotoArchiver

  beforeEach(() => {
    immich = aFakeImmich()
    photoArchiver = new PhotoArchiver(immich.archiveRepository, immich.markRepository)
  })

  describe('archive', () => {
    it('archives the photos, then removes their marks', async () => {
      const moved = await photoArchiver.archive('album-1', ['a', 'b'])

      expect(immich.archive.mock.calls).toEqual([[['a', 'b']]])
      expect(immich.removeArchivedMarks.mock.calls).toEqual([[['a', 'b']]])
      expect(immich.archive.mock.invocationCallOrder[0]).toBeLessThan(
        immich.removeArchivedMarks.mock.invocationCallOrder[0],
      )
      expect(moved).toEqual(new MovedPhotos(['a', 'b'], null))
    })

    it('reports the photos archived, and why, when removing their marks fails', async () => {
      immich.removeArchivedMarks.mockRejectedValue(new Error('Immich said no'))

      expect(await photoArchiver.archive('album-1', ['a'])).toEqual(
        new MovedPhotos(['a'], 'The marks could not be removed. Immich said no'),
      )
    })

    it('unmarks only the photos found in the archive when archiving is refused', async () => {
      immich.archive.mockRejectedValue(new Error('Immich said no'))
      immich.readArchivedIds.mockResolvedValue(['b', 'archived-before'])

      const moved = await photoArchiver.archive('album-1', ['a', 'b'])

      expect(immich.readArchivedIds).toHaveBeenCalledWith('album-1')
      expect(immich.removeArchivedMarks.mock.calls).toEqual([[['b']]])
      expect(moved).toEqual(new MovedPhotos(['b'], 'Immich said no'))
    })
  })

  it('unarchives in batches of up to 500 from unarchive', async () => {
    const photoIds = Array.from({ length: 700 }, (_, index) => `photo-${index}`)

    await photoArchiver.unarchive(photoIds)

    expect(immich.unarchive.mock.calls).toEqual([[photoIds.slice(0, 500)], [photoIds.slice(500)]])
  })
})

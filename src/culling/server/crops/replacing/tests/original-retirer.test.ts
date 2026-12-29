// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../../shared/immich'
import { aCropDetails } from '../../../../testUtils/a-crop-details'
import { OriginalRetirer } from '../original-retirer'
import { UnknownOutcome } from '../unknown-outcome'
import { aFakeReplacingImmich } from './fakes'

const ALBUMS = [
  { id: 'album-1', name: 'Coast' },
  { id: 'album-2', name: 'Trees' },
]
const NO_ANSWER = new ImmichError('Immich did not answer', null)
const REFUSED = new ImmichError('Immich answered 403', 403)
const HALF_DONE = 'The original is archived, but not all of it was tidied up.'

describe('OriginalRetirer', () => {
  let fake: ReturnType<typeof aFakeReplacingImmich>
  let retirer: OriginalRetirer

  beforeEach(() => {
    fake = aFakeReplacingImmich()
    const { archiveRepository, markRepository, albumWriter, assetReader } = fake
    retirer = new OriginalRetirer(archiveRepository, markRepository, albumWriter, assetReader)
  })

  describe('retire', () => {
    const retire = () => retirer.retire('photo-1', ALBUMS)

    it('archives it first, then takes off its mark and takes it out of each album', async () => {
      const failure = await retire()

      expect(fake.retire.mock.calls).toEqual([['photo-1']])
      expect(fake.setMark.mock.calls).toEqual([['photo-1', 'none']])
      expect(fake.removePhotos.mock.calls).toEqual([
        ['album-1', ['photo-1']],
        ['album-2', ['photo-1']],
      ])
      expect(fake.retire).toHaveBeenCalledBefore(fake.setMark)
      expect(fake.setMark).toHaveBeenCalledBefore(fake.removePhotos)
      expect(failure).toBeNull()
    })

    it('throws, and changes nothing more, when Immich refuses to archive it', async () => {
      fake.retire.mockRejectedValue(REFUSED)

      await expect(retire()).rejects.toBe(REFUSED)
      expect(fake.setMark).not.toHaveBeenCalled()
      expect(fake.removePhotos).not.toHaveBeenCalled()
    })

    describe('without an answer to archiving', () => {
      beforeEach(() => {
        fake.retire.mockRejectedValue(NO_ANSWER)
      })

      it('goes on when the original is archived', async () => {
        fake.readAsset.mockResolvedValue(aCropDetails({ isArchived: true }))

        expect(await retire()).toBeNull()
        expect(fake.setMark).toHaveBeenCalledTimes(1)
      })

      it('throws when the original is not archived', async () => {
        fake.readAsset.mockResolvedValue(aCropDetails({ isArchived: false }))

        await expect(retire()).rejects.toBe(NO_ANSWER)
      })

      it('throws UnknownOutcome when the original cannot be read', async () => {
        fake.readAsset.mockRejectedValue(NO_ANSWER)

        await expect(retire()).rejects.toBeInstanceOf(UnknownOutcome)
      })
    })

    it('still takes it out of the albums, and says why, when the mark stays', async () => {
      fake.setMark.mockRejectedValue(new Error('No tags.'))

      expect(await retire()).toBe(`${HALF_DONE} No tags.`)
      expect(fake.removePhotos).toHaveBeenCalledTimes(2)
    })

    it('still takes it out of the others, and names the album, when one fails', async () => {
      fake.removePhotos.mockRejectedValueOnce(new Error('No permission.'))

      expect(await retire()).toBe(`${HALF_DONE} Coast: No permission.`)
      expect(fake.removePhotos).toHaveBeenCalledTimes(2)
    })

    it('names the album that refuses the photo itself', async () => {
      const refusal = { id: 'photo-1', success: false, error: 'no_permission' } as const
      fake.removePhotos.mockResolvedValueOnce([refusal])

      expect(await retire()).toBe(`${HALF_DONE} Coast: Immich refused to take it out.`)
    })
  })

  describe('reinstate', () => {
    const reinstate = () =>
      retirer.reinstate({ photoId: 'photo-1', albums: ALBUMS, isFavourite: true, mark: 'picked' })

    it('puts back the albums and the mark before it leaves the archive', async () => {
      const closed = await reinstate()

      expect(fake.addPhotos.mock.calls).toEqual([
        ['album-1', ['photo-1']],
        ['album-2', ['photo-1']],
      ])
      expect(fake.setMark.mock.calls).toEqual([['photo-1', 'picked']])
      expect(fake.reinstate.mock.calls).toEqual([['photo-1', true]])
      expect(fake.addPhotos).toHaveBeenCalledBefore(fake.setMark)
      expect(fake.setMark).toHaveBeenCalledBefore(fake.reinstate)
      expect(closed).toEqual([])
    })

    it('goes on without an album that is gone, and returns its name', async () => {
      fake.addPhotos.mockRejectedValueOnce(new ImmichError('Immich answered 400', 400))

      expect(await reinstate()).toEqual(['Coast'])
      expect(fake.reinstate).toHaveBeenCalledTimes(1)
    })

    it('leaves it in the archive when a permission is missing', async () => {
      fake.addPhotos.mockRejectedValue(REFUSED)

      await expect(reinstate()).rejects.toBe(REFUSED)
      expect(fake.reinstate).not.toHaveBeenCalled()
    })

    it('leaves it in the archive when the mark is refused', async () => {
      fake.setMark.mockRejectedValue(REFUSED)

      await expect(reinstate()).rejects.toBe(REFUSED)
      expect(fake.reinstate).not.toHaveBeenCalled()
    })
  })
})

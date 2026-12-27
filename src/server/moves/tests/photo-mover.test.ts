// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { aFakeImmich } from '../../tests/fakes'
import { MoveRefusal } from '../move-refusal'
import { PhotoMover } from '../photo-mover'
import { PhotoTrasher } from '../photo-trasher'

const noMarks = { pickedIds: [], culledIds: [], toArchiveIds: [] }

describe('PhotoMover', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let photoMover: PhotoMover

  beforeEach(() => {
    immich = aFakeImmich()
    photoMover = new PhotoMover(
      new PhotoTrasher(immich.assetTrasher, immich.albumReader),
      immich.markRepository,
      immich.archiveRepository,
    )
  })

  describe('applyMarks', () => {
    describe('when keepers are given', () => {
      const request = { trashIds: ['a', 'b'], keeperIds: ['keeper'] }
      const onlyAMoved = { trashedIds: ['a'], archivedIds: [], keptIds: ['b'], failure: null }

      beforeEach(() => {
        immich.readMarks.mockResolvedValue({ ...noMarks, pickedIds: ['keeper'] })
      })

      it('trashes nothing when none of them is still picked', async () => {
        immich.readMarks.mockResolvedValue(noMarks)

        await expect(photoMover.applyMarks('album-1', request)).rejects.toEqual(
          new MoveRefusal('Nothing was moved: none of the picks is still picked in Immich.'),
        )
        expect(immich.trash).not.toHaveBeenCalled()
      })

      it('keeps a photo picked since', async () => {
        immich.readMarks.mockResolvedValue({ ...noMarks, pickedIds: ['keeper', 'b'] })

        const outcome = await photoMover.applyMarks('album-1', request)

        expect(immich.trash.mock.calls).toEqual([[['a']]])
        expect(outcome).toEqual(onlyAMoved)
      })

      it('keeps a photo marked to archive since', async () => {
        immich.readMarks.mockResolvedValue({
          ...noMarks,
          pickedIds: ['keeper'],
          toArchiveIds: ['b'],
        })

        expect(await photoMover.applyMarks('album-1', request)).toEqual(onlyAMoved)
      })

      it('keeps a photo archived in Immich since', async () => {
        immich.readArchivedIds.mockResolvedValue(['b'])

        const outcome = await photoMover.applyMarks('album-1', request)

        expect(immich.readArchivedIds).toHaveBeenCalledWith('album-1')
        expect(outcome).toEqual(onlyAMoved)
      })

      it('reports the photos kept, with the failure, when trashing fails', async () => {
        immich.trash.mockRejectedValue(new Error('Immich said no'))
        immich.readPhotos.mockResolvedValue([aPhoto({ id: 'b' })])

        expect(await photoMover.applyMarks('album-1', request)).toEqual({
          ...onlyAMoved,
          failure: 'Immich said no',
        })
      })
    })

    describe('when no keeper is given', () => {
      it('trashes a photo still culled, and keeps one with no mark', async () => {
        immich.readMarks.mockResolvedValue({ ...noMarks, culledIds: ['a'] })

        const outcome = await photoMover.applyMarks('album-1', {
          trashIds: ['a', 'b'],
          keeperIds: [],
        })

        expect(immich.readMarks).toHaveBeenCalledWith('album-1')
        expect(immich.readArchivedIds).not.toHaveBeenCalled()
        expect(immich.trash.mock.calls).toEqual([[['a']]])
        expect(outcome).toEqual({
          trashedIds: ['a'],
          archivedIds: [],
          keptIds: ['b'],
          failure: null,
        })
      })
    })
  })
})

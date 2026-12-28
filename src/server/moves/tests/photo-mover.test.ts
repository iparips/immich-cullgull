// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { aFakeImmich } from '../../tests/fakes'
import { MoveRefusal } from '../move-refusal'
import { PhotoArchiver } from '../photo-archiver'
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
      new PhotoArchiver(immich.archiveRepository, immich.markRepository),
    )
  })

  describe('applyMarks', () => {
    describe('when keepers are given', () => {
      const request = {
        trashIds: ['a', 'b'],
        archiveIds: [],
        keeperIds: ['keeper'],
        trashesUnpicked: true,
      }
      const onlyAMoved = { trashedIds: ['a'], archivedIds: [], keptIds: ['b'], failure: null }

      beforeEach(() => {
        immich.readMarks.mockResolvedValue({ ...noMarks, pickedIds: ['keeper'] })
      })

      it('moves nothing when none of them is still picked', async () => {
        immich.readMarks.mockResolvedValue({ ...noMarks, toArchiveIds: ['c'] })

        await expect(
          photoMover.applyMarks('album-1', { ...request, archiveIds: ['c'] }),
        ).rejects.toEqual(
          new MoveRefusal('Nothing was moved: none of the picks is still picked in Immich.'),
        )
        expect(immich.archive).not.toHaveBeenCalled()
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

    it('trashes the unmarked with no keeper too, but keeps a photo picked since', async () => {
      immich.readMarks.mockResolvedValue({ ...noMarks, pickedIds: ['b'] })
      const request = { trashIds: ['a', 'b'], archiveIds: [], keeperIds: [], trashesUnpicked: true }

      const { keptIds } = await photoMover.applyMarks('album-1', request)

      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(keptIds).toEqual(['b'])
    })

    describe('when only the culled are to be trashed', () => {
      it('trashes a photo still culled, and keeps one with no mark', async () => {
        immich.readMarks.mockResolvedValue({ ...noMarks, culledIds: ['a'] })

        const outcome = await photoMover.applyMarks('album-1', {
          trashIds: ['a', 'b'],
          archiveIds: [],
          keeperIds: [],
          trashesUnpicked: false,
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

    describe('when photos are to be archived too', () => {
      const request = { trashIds: ['a'], archiveIds: ['b'], keeperIds: [], trashesUnpicked: false }

      beforeEach(() => {
        immich.readMarks.mockResolvedValue({ ...noMarks, culledIds: ['a'], toArchiveIds: ['b'] })
      })

      it('archives before trashing', async () => {
        const outcome = await photoMover.applyMarks('album-1', request)

        expect(immich.archive.mock.calls).toEqual([[['b']]])
        expect(immich.trash.mock.calls).toEqual([[['a']]])
        expect(immich.archive.mock.invocationCallOrder[0]).toBeLessThan(
          immich.trash.mock.invocationCallOrder[0],
        )
        expect(outcome).toEqual({
          trashedIds: ['a'],
          archivedIds: ['b'],
          keptIds: [],
          failure: null,
        })
      })

      it('keeps a photo no longer marked to archive', async () => {
        immich.readMarks.mockResolvedValue({ ...noMarks, culledIds: ['a'] })

        const { keptIds } = await photoMover.applyMarks('album-1', request)

        expect(immich.archive).not.toHaveBeenCalled()
        expect(keptIds).toEqual(['b'])
      })

      it("archives nothing when a photo is to be trashed and Immich's trash is off", async () => {
        immich.isTrashOn.mockResolvedValue(false)

        await expect(photoMover.applyMarks('album-1', request)).rejects.toThrow(MoveRefusal)
        expect(immich.archive).not.toHaveBeenCalled()
      })

      it("archives when there is nothing to trash, though Immich's trash is off", async () => {
        immich.isTrashOn.mockResolvedValue(false)

        const outcome = await photoMover.applyMarks('album-1', { ...request, trashIds: [] })

        expect(outcome.archivedIds).toEqual(['b'])
      })

      it('trashes nothing when archiving fails', async () => {
        immich.archive.mockRejectedValue(new Error('Immich said no'))

        const outcome = await photoMover.applyMarks('album-1', request)

        expect(immich.trash).not.toHaveBeenCalled()
        expect(outcome).toEqual({
          trashedIds: [],
          archivedIds: [],
          keptIds: ['a', 'b'],
          failure: 'Immich said no',
        })
      })

      it('trashes nothing when the marks of the archived cannot be removed', async () => {
        immich.removeArchivedMarks.mockRejectedValue(new Error('Immich said no'))

        const outcome = await photoMover.applyMarks('album-1', request)

        expect(immich.trash).not.toHaveBeenCalled()
        expect(outcome).toEqual({
          trashedIds: [],
          archivedIds: ['b'],
          keptIds: ['a'],
          failure: 'The marks could not be removed. Immich said no',
        })
      })

      it('reports the archived when the trash cannot be checked again after archiving', async () => {
        immich.isTrashOn.mockResolvedValueOnce(true).mockRejectedValueOnce(new Error('No answer'))

        expect(await photoMover.applyMarks('album-1', request)).toEqual({
          trashedIds: [],
          archivedIds: ['b'],
          keptIds: ['a'],
          failure: 'No answer',
        })
        expect(immich.trash).not.toHaveBeenCalled()
      })

      it('reports the archived and the kept when trashing fails after archiving', async () => {
        immich.trash.mockRejectedValue(new Error('Immich said no'))
        immich.readPhotos.mockResolvedValue([aPhoto({ id: 'a' })])

        expect(await photoMover.applyMarks('album-1', request)).toEqual({
          trashedIds: [],
          archivedIds: ['b'],
          keptIds: ['a'],
          failure: 'Immich said no',
        })
      })
    })
  })

  describe('archive', () => {
    it('archives a photo without reading any marks', async () => {
      const outcome = await photoMover.archive('album-1', ['a'])

      expect(immich.archive.mock.calls).toEqual([[['a']]])
      expect(immich.readMarks).not.toHaveBeenCalled()
      expect(outcome).toEqual({ trashedIds: [], archivedIds: ['a'], keptIds: [], failure: null })
    })

    it('reports the photos kept, with the failure, when archiving fails', async () => {
      immich.archive.mockRejectedValue(new Error('Immich said no'))

      expect(await photoMover.archive('album-1', ['a'])).toEqual({
        trashedIds: [],
        archivedIds: [],
        keptIds: ['a'],
        failure: 'Immich said no',
      })
    })
  })
})

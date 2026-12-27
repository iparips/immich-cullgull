// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { PhotoTrasher } from '../photo-trasher'
import { PhotoMover } from '../photo-mover'
import { MoveRefusal } from '../move-refusal'
import { aFakeImmich } from '../../tests/fakes'

describe('PhotoMover', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let photoMover: PhotoMover

  beforeEach(() => {
    immich = aFakeImmich()
    immich.readMarks.mockResolvedValue({ pickedIds: ['keeper'], culledIds: [], toArchiveIds: [] })
    photoMover = new PhotoMover(
      new PhotoTrasher(immich.assetTrasher, immich.albumReader),
      immich.markRepository,
      immich.archiveRepository,
    )
  })

  describe('trash', () => {
    describe('when trashing is refused', () => {
      it("trashes nothing when Immich's trash is off", async () => {
        immich.isTrashOn.mockResolvedValue(false)

        await expect(
          photoMover.trash('album-1', { photoIds: ['a'], keeperIds: ['keeper'] }),
        ).rejects.toEqual(new MoveRefusal("Nothing was trashed: Immich's trash is turned off."))
        expect(immich.trash).not.toHaveBeenCalled()
      })

      it.each([[[]], [['unpicked-since']]])(
        'trashes nothing when the keepers are %j, none of them still picked',
        async (keeperIds) => {
          await expect(photoMover.trash('album-1', { photoIds: ['a'], keeperIds })).rejects.toEqual(
            new MoveRefusal('Nothing was trashed: none of the picks is still picked in Immich.'),
          )
          expect(immich.trash).not.toHaveBeenCalled()
        },
      )
    })

    describe('when every batch succeeds', () => {
      it('reports every photo moved and no failure', async () => {
        const outcome = await photoMover.trash('album-1', {
          photoIds: ['a', 'b'],
          keeperIds: ['keeper'],
        })

        expect(immich.trash.mock.calls).toEqual([[['a', 'b']]])
        expect(outcome).toEqual({ movedIds: ['a', 'b'], keptIds: [], failure: null })
      })

      it('leaves out a photo picked after the page loaded, and reports it kept', async () => {
        immich.readMarks.mockResolvedValue({
          pickedIds: ['keeper', 'b'],
          culledIds: [],
          toArchiveIds: [],
        })

        const outcome = await photoMover.trash('album-1', {
          photoIds: ['a', 'b'],
          keeperIds: ['keeper'],
        })

        expect(immich.trash.mock.calls).toEqual([[['a']]])
        expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
      })
    })

    it('leaves out a photo marked to archive since, and reports it kept', async () => {
      immich.readMarks.mockResolvedValue({
        pickedIds: ['keeper'],
        culledIds: [],
        toArchiveIds: ['b'],
      })

      const outcome = await photoMover.trash('album-1', {
        photoIds: ['a', 'b'],
        keeperIds: ['keeper'],
      })

      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
    })

    it('leaves out a photo archived in Immich since, and reports it kept', async () => {
      immich.readArchivedIds.mockResolvedValue(['b'])

      const outcome = await photoMover.trash('album-1', {
        photoIds: ['a', 'b'],
        keeperIds: ['keeper'],
      })

      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
    })

    describe('when there are more than 500 photos', () => {
      const photoIds = Array.from({ length: 1200 }, (_, index) => `photo-${index}`)
      const request = { photoIds, keeperIds: ['keeper'] }

      it('sends them in batches of up to 500', async () => {
        await photoMover.trash('album-1', request)

        expect(immich.trash.mock.calls).toEqual([
          [photoIds.slice(0, 500)],
          [photoIds.slice(500, 1000)],
          [photoIds.slice(1000)],
        ])
      })

      it('stops when the second batch fails, and reports what the album shows moved', async () => {
        immich.trash.mockResolvedValueOnce().mockRejectedValueOnce(new Error('Immich said no'))
        immich.readPhotos.mockResolvedValue(photoIds.slice(700).map((id) => aPhoto({ id })))

        const outcome = await photoMover.trash('album-1', request)

        expect(immich.trash).toHaveBeenCalledTimes(2)
        expect(outcome).toEqual({
          movedIds: photoIds.slice(0, 700),
          keptIds: photoIds.slice(700),
          failure: 'Immich said no',
        })
      })

      it('reports a photo it spared as kept when a batch fails, though the album hides it', async () => {
        immich.readArchivedIds.mockResolvedValue(['b'])
        immich.trash.mockRejectedValue(new Error('Immich said no'))
        immich.readPhotos.mockResolvedValue([aPhoto({ id: 'a' })])

        const outcome = await photoMover.trash('album-1', {
          photoIds: ['a', 'b'],
          keeperIds: ['keeper'],
        })

        expect(outcome).toEqual({ movedIds: [], keptIds: ['a', 'b'], failure: 'Immich said no' })
      })

      it('reports only finished batches as moved when the album cannot be read after a failure', async () => {
        immich.trash.mockResolvedValueOnce().mockRejectedValueOnce(new Error('Immich said no'))
        immich.readPhotos.mockRejectedValue(new Error('gone'))

        expect(await photoMover.trash('album-1', request)).toEqual({
          movedIds: photoIds.slice(0, 500),
          keptIds: photoIds.slice(500),
          failure: 'Immich said no. The album could not be read again, so reload the page.',
        })
      })
    })
  })

  describe('trashCulled', () => {
    it('trashes what is still culled with nothing picked, and reports the rest kept', async () => {
      immich.readMarks.mockResolvedValue({ pickedIds: [], culledIds: ['a'], toArchiveIds: [] })

      const outcome = await photoMover.trashCulled('album-1', ['a', 'b'])

      expect(immich.readMarks).toHaveBeenCalledWith('album-1')
      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
    })

    it("trashes nothing when Immich's trash is off", async () => {
      immich.readMarks.mockResolvedValue({ pickedIds: [], culledIds: ['a'], toArchiveIds: [] })
      immich.isTrashOn.mockResolvedValue(false)

      await expect(photoMover.trashCulled('album-1', ['a'])).rejects.toThrow(MoveRefusal)
      expect(immich.trash).not.toHaveBeenCalled()
    })
  })
})

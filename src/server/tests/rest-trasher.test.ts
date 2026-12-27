// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { PhotoTrasher } from '../photo-trasher'
import { RestTrasher } from '../rest-trasher'
import { TrashRefusal } from '../trash-refusal'
import { aFakeImmich } from './fakes'

describe('RestTrasher', () => {
  let immich: ReturnType<typeof aFakeImmich>
  let trasher: RestTrasher

  beforeEach(() => {
    immich = aFakeImmich()
    immich.readMarks.mockResolvedValue({ pickedIds: ['keeper'], culledIds: [], archivedIds: [] })
    trasher = new RestTrasher(
      new PhotoTrasher(immich.assetTrasher, immich.albumReader),
      immich.markRepository,
    )
  })

  describe('trash', () => {
    describe('when trashing is refused', () => {
      it("trashes nothing when Immich's trash is off", async () => {
        immich.isTrashOn.mockResolvedValue(false)

        await expect(
          trasher.trash('album-1', { photoIds: ['a'], keeperIds: ['keeper'] }),
        ).rejects.toEqual(new TrashRefusal("Nothing was trashed: Immich's trash is turned off."))
        expect(immich.trash).not.toHaveBeenCalled()
      })

      it.each([[[]], [['unpicked-since']]])(
        'trashes nothing when the keepers are %j, none of them still picked',
        async (keeperIds) => {
          await expect(trasher.trash('album-1', { photoIds: ['a'], keeperIds })).rejects.toEqual(
            new TrashRefusal('Nothing was trashed: none of the picks is still picked in Immich.'),
          )
          expect(immich.trash).not.toHaveBeenCalled()
        },
      )
    })

    describe('when every batch succeeds', () => {
      it('reports every photo moved and no failure', async () => {
        const outcome = await trasher.trash('album-1', {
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
          archivedIds: [],
        })

        const outcome = await trasher.trash('album-1', {
          photoIds: ['a', 'b'],
          keeperIds: ['keeper'],
        })

        expect(immich.trash.mock.calls).toEqual([[['a']]])
        expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
      })
    })

    it('leaves out an archived photo, and reports it kept', async () => {
      immich.readMarks.mockResolvedValue({
        pickedIds: ['keeper'],
        culledIds: [],
        archivedIds: ['b'],
      })

      const outcome = await trasher.trash('album-1', {
        photoIds: ['a', 'b'],
        keeperIds: ['keeper'],
      })

      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
    })

    it('leaves out a photo put in an album after the photos in no album were read', async () => {
      immich.readPhotos.mockResolvedValue([aPhoto({ id: 'a' })])

      const outcome = await trasher.trash('no-album', {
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
        await trasher.trash('album-1', request)

        expect(immich.trash.mock.calls).toEqual([
          [photoIds.slice(0, 500)],
          [photoIds.slice(500, 1000)],
          [photoIds.slice(1000)],
        ])
      })

      it('stops when the second batch fails, and reports what the album shows moved', async () => {
        immich.trash.mockResolvedValueOnce().mockRejectedValueOnce(new Error('Immich said no'))
        immich.readPhotos.mockResolvedValue(photoIds.slice(700).map((id) => aPhoto({ id })))

        const outcome = await trasher.trash('album-1', request)

        expect(immich.trash).toHaveBeenCalledTimes(2)
        expect(outcome).toEqual({
          movedIds: photoIds.slice(0, 700),
          keptIds: photoIds.slice(700),
          failure: 'Immich said no',
        })
      })

      it('reports only finished batches as moved when the album cannot be read after a failure', async () => {
        immich.trash.mockResolvedValueOnce().mockRejectedValueOnce(new Error('Immich said no'))
        immich.readPhotos.mockRejectedValue(new Error('gone'))

        expect(await trasher.trash('album-1', request)).toEqual({
          movedIds: photoIds.slice(0, 500),
          keptIds: photoIds.slice(500),
          failure: 'Immich said no. The album could not be read again, so reload the page.',
        })
      })
    })
  })

  describe('trashCulled', () => {
    it('trashes what is still culled with nothing picked, and reports the rest kept', async () => {
      immich.readMarks.mockResolvedValue({ pickedIds: [], culledIds: ['a'], archivedIds: [] })

      const outcome = await trasher.trashCulled('album-1', ['a', 'b'])

      expect(immich.readMarks).toHaveBeenCalledWith('album-1')
      expect(immich.trash.mock.calls).toEqual([[['a']]])
      expect(outcome).toEqual({ movedIds: ['a'], keptIds: ['b'], failure: null })
    })

    it("trashes nothing when Immich's trash is off", async () => {
      immich.readMarks.mockResolvedValue({ pickedIds: [], culledIds: ['a'], archivedIds: [] })
      immich.isTrashOn.mockResolvedValue(false)

      await expect(trasher.trashCulled('album-1', ['a'])).rejects.toThrow(TrashRefusal)
      expect(immich.trash).not.toHaveBeenCalled()
    })
  })
})

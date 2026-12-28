import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { CullState } from '../../../../culling'
import { aGroup } from '../../../../testUtils/a-group'
import type { AlbumContents } from '../../../../wire/models/album-contents'
import type { MoveOutcome } from '../../../../wire/models/move-outcome'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'

const photos = ['a', 'b', 'c', 'x', 'y'].map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
const contents: AlbumContents = {
  photos,
  pickedIds: [],
  culledIds: [],
  toArchiveIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}
const nothingMoved: MoveOutcome = { trashedIds: [], archivedIds: [], keptIds: [], failure: null }

describe('SessionPhotoMover', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession
  const getAlbumIds = () => session.state.album.photos.map(({ id }) => id)

  const openAlbum = (fields: Partial<AlbumContents> = {}) => {
    fake.readAlbum.mockResolvedValue({ ...contents, ...fields })
    return CullSessionFactory.open(fake.api, 'album-1', (changed) => {
      session = changed
    })
  }

  /** Opens an album with the group a, b and c selected, and x and y grouped after it. */
  const openGroups = async (fields: Partial<AlbumContents> = {}) => {
    await openAlbum(fields)
    session.update((state) => state.groupByHand(['a', 'b', 'c']).groupByHand(['x', 'y']))
    session.update((state) => state.selectGroup(0))
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbumNames.mockResolvedValue({})
    fake.setMark.mockResolvedValue()
    fake.markLookedAt.mockResolvedValue()
    fake.applyMarks.mockResolvedValue(nothingMoved)
  })

  describe('trashGroupUnpicked', () => {
    describe('when the group has a pick', () => {
      beforeEach(() => openGroups({ pickedIds: ['b'] }))

      it("sends the group's unpicked photos and its keepers, then moves on, when all moved", async () => {
        fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a', 'c'] })

        await session.trashGroupUnpicked()

        expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
          trashIds: ['a', 'c'],
          archiveIds: [],
          keeperIds: ['b'],
          trashesUnpicked: true,
        })
        expect(fake.markLookedAt).toHaveBeenCalledWith(['a', 'b', 'c'])
        expect(getAlbumIds()).toEqual(['b', 'x', 'y'])
        expect(session.state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
        expect(session.message).toBe("2 photos moved to Immich's trash.")
      })

      it('stays on the group, reloads the album and names what was kept when some are', async () => {
        fake.applyMarks.mockResolvedValue({
          ...nothingMoved,
          trashedIds: ['a'],
          keptIds: ['c'],
          failure: 'Immich said no',
        })
        fake.readAlbum.mockResolvedValue({ ...contents, photos: photos.slice(1), pickedIds: ['b'] })

        await session.trashGroupUnpicked()

        expect(fake.markLookedAt).not.toHaveBeenCalled()
        expect(session.state.getCurrentGroup()?.photoIds).toEqual(['b', 'c'])
        expect(session.state.album.pickedIds).toEqual(new Set(['b']))
        expect(session.message).toBe(
          "1 photo moved to Immich's trash. 1 photo still in the album: c.jpg. Immich said no",
        )
      })

      it('says to reload, having dropped what moved, when the album cannot be read again', async () => {
        fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a'], keptIds: ['c'] })
        fake.readAlbum.mockRejectedValue(new Error('gone'))

        await session.trashGroupUnpicked()

        expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
        expect(session.message).toBe(
          "The album could not be read again. Reload the page. 1 photo moved to Immich's trash. 1 photo still in the album: c.jpg.",
        )
      })

      it('says why, and reloads the album, when the server refuses', async () => {
        fake.applyMarks.mockRejectedValue(new Error('Trash is off.'))

        await session.trashGroupUnpicked()

        expect(fake.readAlbum).toHaveBeenCalledTimes(2)
        expect(session.message).toBe('Trash is off.')
        expect(session.isMoving).toBe(false)
      })

      it('ignores every other change until the photos have moved', () => {
        fake.applyMarks.mockReturnValue(new Promise(() => {}))
        void session.trashGroupUnpicked()
        const { state } = session

        void session.trashGroupUnpicked()
        void session.toggleMark('a', 'picked')
        void session.moveOn()
        session.update((current) => current.groupByHand(['b', 'x']))

        expect(session.isMoving).toBe(true)
        expect(session.state).toBe(state)
        expect(fake.applyMarks).toHaveBeenCalledOnce()
      })
    })

    describe('when the group also has a cull and a photo marked to archive', () => {
      const marks = { pickedIds: ['b'], culledIds: ['a'], toArchiveIds: ['c'] }
      const grouped = ['a', 'b', 'c', 'x']

      beforeEach(async () => {
        await openAlbum(marks)
        const groups = [aGroup({ photoIds: grouped }), aGroup({ photoIds: ['y'] })]
        session.update((state) => new CullState(state.album, groups, 0))
        fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a', 'x'] })
      })

      it('sends the cull and the unmarked, with the pick as keeper and none to archive', async () => {
        await session.trashGroupUnpicked()

        expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
          trashIds: ['a', 'x'],
          archiveIds: [],
          keeperIds: ['b'],
          trashesUnpicked: true,
        })
      })

      it('selects the next group, and marks the whole group looked at', async () => {
        await session.trashGroupUnpicked()

        expect(session.state.getCurrentGroup()?.photoIds).toEqual(['y'])
        expect(fake.markLookedAt).toHaveBeenCalledWith(grouped)
      })

      it('has dropped the photos before the looked-at request is answered', async () => {
        fake.markLookedAt.mockReturnValue(new Promise(() => {}))

        void session.trashGroupUnpicked()
        await expect.poll(() => fake.markLookedAt.mock.calls.length).toBe(1)

        expect(getAlbumIds()).toEqual(['b', 'c', 'y'])
        expect(session.message).toBe("2 photos moved to Immich's trash.")
      })

      it('keeps the report, and adds that the group will be offered again, when that fails', async () => {
        fake.markLookedAt.mockRejectedValue(new Error('gone'))

        await session.trashGroupUnpicked()

        expect(session.message).toBe(
          "2 photos moved to Immich's trash. That group will be offered again, since it was not saved as looked at. gone",
        )
      })
    })

    it('sends every photo of a group with no pick, then selects the next group', async () => {
      await openGroups({ culledIds: ['a'] })
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a', 'b', 'c'] })

      await session.trashGroupUnpicked()

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['a', 'b', 'c'],
        archiveIds: [],
        keeperIds: [],
        trashesUnpicked: true,
      })
      expect(getAlbumIds()).toEqual(['x', 'y'])
      expect(session.state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
    })

    it('sends nothing when no group is selected', async () => {
      await openAlbum({ pickedIds: ['b'] })

      await session.trashGroupUnpicked()

      expect(fake.applyMarks).not.toHaveBeenCalled()
    })
  })

  it('sends nothing from trashUnpicked, and answers false, when every photo is picked', async () => {
    await openAlbum({ pickedIds: ['a', 'b'] })

    expect(await session.trashUnpicked(['a', 'b'])).toBe(false)
    expect(fake.applyMarks).not.toHaveBeenCalled()
  })

  describe('trashUnpicked', () => {
    beforeEach(() => openGroups({ pickedIds: ['b'], toArchiveIds: ['c'] }))

    it('sends the unpicked given with their picks, but none to archive, and stays on the group', async () => {
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a'] })

      await session.trashUnpicked(['a', 'b', 'c'])

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['a'],
        archiveIds: [],
        keeperIds: ['b'],
        trashesUnpicked: true,
      })
      expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
      expect(fake.markLookedAt).not.toHaveBeenCalled()
    })

    it.each([
      ['true when every photo moved', { trashedIds: ['a'] }, true],
      ['false when a photo was kept', { keptIds: ['a'] }, false],
    ])('answers %s', async (_, outcome, expected) => {
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, ...outcome })

      expect(await session.trashUnpicked(['a', 'b'])).toBe(expected)
    })

    it('answers false when the server refuses', async () => {
      fake.applyMarks.mockRejectedValue(new Error('Trash is off.'))

      expect(await session.trashUnpicked(['a', 'b'])).toBe(false)
    })

    it('ignores a pick while the album is read again, since the answer would undo it', async () => {
      const reloading = Promise.withResolvers<AlbumContents>()
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, keptIds: ['a'] })
      fake.readAlbum.mockReturnValue(reloading.promise)
      const trashing = session.trashUnpicked(['a', 'b'])
      await expect.poll(() => fake.readAlbum.mock.calls.length).toBe(2)

      await session.toggleMark('c', 'picked')
      expect(fake.setMark).not.toHaveBeenCalled()

      reloading.resolve(contents)
      await trashing
      expect(session.isMoving).toBe(false)
    })
  })

  describe('trashCulled', () => {
    it('sends the culled among those given alone, with no keeper', async () => {
      await openAlbum({ pickedIds: ['a'], culledIds: ['b', 'x'] })

      await session.trashCulled(['a', 'b', 'c'])

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['b'],
        archiveIds: [],
        keeperIds: [],
        trashesUnpicked: false,
      })
    })

    it('drops a group that it empties, and selects the next', async () => {
      await openGroups({ culledIds: ['a', 'b', 'c'] })
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a', 'b', 'c'] })

      await session.trashCulled(['a', 'b', 'c'])

      expect(session.state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
    })
  })

  it('sends the photos given whatever their marks, and drops them, from archivePhotos', async () => {
    await openAlbum({ pickedIds: ['a'], culledIds: ['b'] })
    fake.archive.mockResolvedValue({ ...nothingMoved, archivedIds: ['a', 'b'] })

    expect(await session.archivePhotos(['a', 'b'])).toBe(true)

    expect(fake.archive).toHaveBeenCalledWith('album-1', ['a', 'b'])
    expect(getAlbumIds()).toEqual(['c', 'x', 'y'])
  })

  it('answers false from archivePhotos when Immich refuses', async () => {
    await openAlbum({})
    fake.archive.mockResolvedValue({ ...nothingMoved, keptIds: ['a'], failure: 'Immich said no' })

    expect(await session.archivePhotos(['a'])).toBe(false)
  })
})

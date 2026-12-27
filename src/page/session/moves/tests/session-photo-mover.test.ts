import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { CullState } from '../../../../culling'
import { aGroup } from '../../../../testUtils/a-group'
import type { AlbumContents } from '../../../../wire/models/album-contents'
import type { MoveOutcome } from '../../../../wire/models/move-outcome'
import type { CullSession } from '../../cull-session'
import { CullSessionFactory } from '../../cull-session-factory'
import { LastMove } from '../last-move'

const photos = ['a', 'b', 'c', 'x', 'y'].map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
const contents: AlbumContents = {
  photos,
  pickedIds: [],
  culledIds: [],
  toArchiveIds: [],
  lookedAtIds: [],
  isTrashOn: true,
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

  describe('finishGroup', () => {
    describe('when the group has a pick', () => {
      beforeEach(() => openGroups({ pickedIds: ['b'] }))

      it("sends the group's unpicked photos and its keepers, then moves on, when all moved", async () => {
        fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a', 'c'] })

        await session.finishGroup()

        expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
          trashIds: ['a', 'c'],
          archiveIds: [],
          keeperIds: ['b'],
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

        await session.finishGroup()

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

        await session.finishGroup()

        expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
        expect(session.message).toBe(
          "The album could not be read again. Reload the page. 1 photo moved to Immich's trash. 1 photo still in the album: c.jpg.",
        )
      })

      it('says why, and reloads the album, when the server refuses', async () => {
        fake.applyMarks.mockRejectedValue(new Error('Trash is off.'))

        await session.finishGroup()

        expect(fake.readAlbum).toHaveBeenCalledTimes(2)
        expect(session.message).toBe('Trash is off.')
        expect(session.isMoving).toBe(false)
      })

      it('ignores every other change until the photos have moved', () => {
        fake.applyMarks.mockReturnValue(new Promise(() => {}))
        void session.finishGroup()
        const { state } = session

        void session.finishGroup()
        void session.toggleMark('a', 'picked')
        void session.moveOn()
        session.update((current) => current.groupByHand(['b', 'x']))

        expect(session.isMoving).toBe(true)
        expect(session.state).toBe(state)
        expect(fake.applyMarks).toHaveBeenCalledOnce()
      })
    })

    it('sends the three lists, and drops both the archived and the trashed when all moved', async () => {
      await openGroups({ pickedIds: ['b'], toArchiveIds: ['c'] })
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a'], archivedIds: ['c'] })

      await session.finishGroup()

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['a'],
        archiveIds: ['c'],
        keeperIds: ['b'],
      })
      expect(getAlbumIds()).toEqual(['b', 'x', 'y'])
      expect(session.message).toBe("1 photo archived. 1 photo moved to Immich's trash.")
    })

    it('sends the cull alone and leaves the unmarked photos when there is no pick', async () => {
      await openGroups({ culledIds: ['a'] })
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, trashedIds: ['a'] })

      await session.finishGroup()

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['a'],
        archiveIds: [],
        keeperIds: [],
      })
      expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
      expect(session.state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
    })

    it('moves on once when every photo of the group leaves the album', async () => {
      await openAlbum({ toArchiveIds: ['a', 'b'] })
      const pairs = [
        ['a', 'b'],
        ['c', 'x'],
        ['y', 'z'],
      ].map((photoIds) => aGroup({ photoIds }))
      session.update((state) => new CullState(state.album, pairs, 0))
      fake.applyMarks.mockResolvedValue({ ...nothingMoved, archivedIds: ['a', 'b'] })

      await session.finishGroup()

      expect(session.state.getCurrentGroup()?.photoIds).toEqual(['c', 'x'])
    })

    it('stays without the archived photo, and offers to undo it, when trashing failed', async () => {
      await openGroups({ culledIds: ['a'], toArchiveIds: ['c'] })
      fake.applyMarks.mockResolvedValue({
        ...nothingMoved,
        archivedIds: ['c'],
        keptIds: ['a'],
        failure: 'Immich said no',
      })
      fake.readAlbum.mockResolvedValue({
        ...contents,
        photos: photos.filter(({ id }) => id !== 'c'),
      })

      await session.finishGroup()

      expect(fake.readAlbum).toHaveBeenCalledTimes(2)
      expect(session.state.getCurrentGroup()?.photoIds).toEqual(['a', 'b'])
      expect(session.lastMove).toEqual(new LastMove([], ['c'], [], ['c']))
      expect(session.message).toBe(
        '1 photo archived. 1 photo still in the album: a.jpg. Immich said no',
      )
    })

    it('sends nothing for a group with no marks', async () => {
      await openGroups()

      await session.finishGroup()

      expect(fake.applyMarks).not.toHaveBeenCalled()
    })

    it('sends nothing when no group is selected', async () => {
      await openAlbum({ pickedIds: ['b'] })

      await session.finishGroup()

      expect(fake.applyMarks).not.toHaveBeenCalled()
    })
  })

  it('sends a photo marked to archive from finishPhotos, and marks nothing looked at', async () => {
    await openGroups({ toArchiveIds: ['a'] })

    await session.finishPhotos(['a', 'b'])

    expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
      trashIds: [],
      archiveIds: ['a'],
      keeperIds: [],
    })
    expect(fake.markLookedAt).not.toHaveBeenCalled()
  })

  it('sends nothing from trashUnpicked when nothing is picked', async () => {
    await openAlbum({ culledIds: ['a'] })

    await session.trashUnpicked(['a', 'b'])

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
      })
      expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
      expect(fake.markLookedAt).not.toHaveBeenCalled()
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

  it('sends the marked photos alone, with no keeper, from archiveMarked', async () => {
    await openAlbum({ pickedIds: ['a'], culledIds: ['b'], toArchiveIds: ['c', 'x'] })

    await session.archiveMarked()

    expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
      trashIds: [],
      archiveIds: ['c', 'x'],
      keeperIds: [],
    })
  })

  it('sends the photos given whatever their marks, and drops them, from archivePhotos', async () => {
    await openAlbum({ pickedIds: ['a'], culledIds: ['b'] })
    fake.archive.mockResolvedValue({ ...nothingMoved, archivedIds: ['a', 'b'] })

    await session.archivePhotos(['a', 'b'])

    expect(fake.archive).toHaveBeenCalledWith('album-1', ['a', 'b'])
    expect(getAlbumIds()).toEqual(['c', 'x', 'y'])
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { TIMELINE_ID } from '../../../wire/models/timeline'
import type { CullSession } from '../cull-session'
import { CullSessionFactory } from '../cull-session-factory'
import { PhotoMove } from '../moves/photo-move'
import { UndoHistory } from '../moves/undo-history'

describe('CullSessionFactory', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession

  const openAlbum = (culledIds: string[], albumId = 'album-1', toArchiveIds: string[] = []) => {
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds,
      toArchiveIds,
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    return CullSessionFactory.open(fake.api, albumId, (changed) => {
      session = changed
    })
  }

  const findLastStep = () => session.history.findLast(session.state.album)

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbumNames.mockResolvedValue({})
    fake.applyMarks.mockResolvedValue({
      trashedIds: ['a'],
      archivedIds: [],
      keptIds: [],
      failure: null,
    })
  })

  describe('open', () => {
    it.each([
      ['album-1', ['a', 'b']],
      [TIMELINE_ID, ['b', 'a']],
    ])('shows %s in the order it starts in', async (albumId, expectedIds) => {
      await openAlbum([], albumId)

      expect(session.state.album.photos.map(({ id }) => id)).toEqual(expectedIds)
    })
  })

  it('changes the favourite of the photo given in toggleFavourite', async () => {
    await openAlbum([])
    fake.setMark.mockResolvedValue()
    fake.setFavourite.mockResolvedValue()

    await session.toggleFavourite('b')

    expect(fake.setFavourite.mock.calls).toEqual([['b', true]])
    expect(session.state.album.isFavourite('b')).toBe(true)
  })

  describe('trashCulled', () => {
    it('sends the culled photos and drops them from the album', async () => {
      await openAlbum(['a'])

      await session.trashCulled(['a', 'b'])

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', {
        trashIds: ['a'],
        archiveIds: [],
        keeperIds: [],
        trashesUnpicked: false,
      })
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['b'])
      expect(session.message).toBe("1 photo moved to Immich's trash.")
    })

    it('sends nothing when no photo is culled', async () => {
      await openAlbum([])

      await session.trashCulled(['a', 'b'])

      expect(fake.applyMarks).not.toHaveBeenCalled()
    })
  })

  describe('undo', () => {
    beforeEach(async () => {
      fake.undo.mockResolvedValue()
      await openAlbum(['a'])
      await session.trashCulled(['a', 'b'])
    })

    it('restores what the last delete moved, and shows it again', async () => {
      await session.undo()

      expect(fake.undo).toHaveBeenCalledWith({
        trashedIds: ['a'],
        archivedIds: [],
        culledIds: [],
        toArchiveIds: [],
      })
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['a', 'b'])
      expect(session).toMatchObject({ history: new UndoHistory(), isMoving: false })
      expect(session.message).toBe("1 photo restored from Immich's trash.")
    })

    it('sends a photo marked to archive as archived and as marked, and says it came back', async () => {
      fake.archive.mockResolvedValue({
        trashedIds: [],
        archivedIds: ['b'],
        keptIds: [],
        failure: null,
      })
      await openAlbum([], 'album-1', ['b'])
      await session.archivePhotos(['b'])

      await session.undo()

      expect(fake.undo).toHaveBeenCalledWith({
        trashedIds: [],
        archivedIds: ['b'],
        culledIds: [],
        toArchiveIds: ['b'],
      })
      expect(session.message).toBe('1 photo taken out of the archive.')
    })

    it('sends the culled archived from the grid as archived and as culled', async () => {
      await openAlbum(['a'])
      fake.archive.mockResolvedValue({
        trashedIds: [],
        archivedIds: ['a'],
        keptIds: [],
        failure: null,
      })
      await session.archivePhotos(['a'])

      await session.undo()

      expect(fake.undo).toHaveBeenCalledWith({
        trashedIds: [],
        archivedIds: ['a'],
        culledIds: ['a'],
        toArchiveIds: [],
      })
    })

    it('keeps the order chosen before it', async () => {
      session.update((state) => state.sortPhotos('newest'))

      await session.undo()

      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['b', 'a'])
    })

    it('says so and can be tried again when restoring fails', async () => {
      fake.undo.mockRejectedValue(new Error('Immich said no'))

      await session.undo()

      expect(findLastStep()).toEqual(new PhotoMove(['a'], [], [], []))
      expect(session.message).toBe('The photos could not all be put back. Immich said no')
    })

    it('sends nothing once it is undone', async () => {
      await session.undo()
      await session.undo()

      expect(fake.undo).toHaveBeenCalledOnce()
    })

    it('takes back an archive, then the delete before it', async () => {
      fake.archive.mockResolvedValue({
        trashedIds: [],
        archivedIds: ['b'],
        keptIds: [],
        failure: null,
      })
      await session.archivePhotos(['b'])

      await session.undo()
      await session.undo()

      const noIds = { trashedIds: [], archivedIds: [], culledIds: [], toArchiveIds: [] }
      expect(fake.undo.mock.calls).toEqual([
        [{ ...noIds, archivedIds: ['b'] }],
        [{ ...noIds, trashedIds: ['a'] }],
      ])
      expect(findLastStep()).toBeNull()
    })

    it('keeps the last undo when a later delete moves nothing', async () => {
      await openAlbum(['a', 'b'])
      await session.trashCulled(['a', 'b'])
      fake.applyMarks.mockResolvedValue({
        trashedIds: [],
        archivedIds: [],
        keptIds: ['b'],
        failure: null,
      })

      await session.trashCulled(['a', 'b'])

      expect(findLastStep()).toEqual(new PhotoMove(['a'], [], [], []))
    })
  })
})

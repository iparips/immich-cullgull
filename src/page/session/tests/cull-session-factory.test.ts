import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { TIMELINE_ID } from '../../../wire/models/timeline'
import type { CullSession } from '../cull-session'
import { CullSessionFactory } from '../cull-session-factory'

describe('CullSessionFactory', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession

  const openAlbum = (culledIds: string[], albumId = 'album-1') => {
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds,
      toArchiveIds: [],
      lookedAtIds: [],
      isTrashOn: true,
      fullSizePixelBudget: 9,
    })
    return CullSessionFactory.open(fake.api, albumId, (changed) => {
      session = changed
    })
  }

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

  describe('trashCulled', () => {
    it('sends the culled photos and drops them from the album', async () => {
      await openAlbum(['a'])

      await session.trashCulled()

      expect(fake.applyMarks).toHaveBeenCalledWith('album-1', { trashIds: ['a'], keeperIds: [] })
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['b'])
      expect(session.message).toBe("1 photo moved to Immich's trash.")
    })

    it('sends nothing when no photo is culled', async () => {
      await openAlbum([])

      await session.trashCulled()

      expect(fake.applyMarks).not.toHaveBeenCalled()
    })
  })

  describe('undo', () => {
    beforeEach(async () => {
      fake.restore.mockResolvedValue()
      await openAlbum(['a'])
      await session.trashCulled()
    })

    it('restores what the last delete moved, and shows it again', async () => {
      expect(session.trashedIds).toEqual(['a'])

      await session.undo()

      expect(fake.restore).toHaveBeenCalledWith(['a'])
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['a', 'b'])
      expect(session).toMatchObject({ trashedIds: [], isMoving: false })
      expect(session.message).toBe("1 photo restored from Immich's trash.")
    })

    it('keeps the order chosen before it', async () => {
      session.update((state) => state.sortPhotos('newest'))

      await session.undo()

      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['b', 'a'])
    })

    it('says so and can be tried again when restoring fails', async () => {
      fake.restore.mockRejectedValue(new Error('Immich said no'))

      await session.undo()

      expect(session.trashedIds).toEqual(['a'])
      expect(session.message).toBe('The photos could not all be restored. Immich said no')
    })

    it('sends nothing once it is undone', async () => {
      await session.undo()
      await session.undo()

      expect(fake.restore).toHaveBeenCalledOnce()
    })

    it('keeps the last undo when a later delete moves nothing', async () => {
      await openAlbum(['a', 'b'])
      await session.trashCulled()
      fake.applyMarks.mockResolvedValue({
        trashedIds: [],
        archivedIds: [],
        keptIds: ['b'],
        failure: null,
      })

      await session.trashCulled()

      expect(session.trashedIds).toEqual(['a'])
    })
  })
})

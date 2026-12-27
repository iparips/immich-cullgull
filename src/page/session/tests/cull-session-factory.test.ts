import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import type { CullSession } from '../cull-session'
import { CullSessionFactory } from '../cull-session-factory'

describe('CullSessionFactory', () => {
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession

  const openAlbum = (culledIds: string[]) => {
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b'].map((id) => aPhoto({ id })),
      pickedIds: [],
      culledIds,
      archivedIds: [],
      lookedAtIds: [],
      isTrashOn: true,
      fullSizePixelBudget: 9,
    })
    return CullSessionFactory.open(fake.api, 'album-1', (changed) => {
      session = changed
    })
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbumNames.mockResolvedValue({})
    fake.trashCulled.mockResolvedValue({ movedIds: ['a'], keptIds: [], failure: null })
  })

  describe('trashCulled', () => {
    it('sends the culled photos and drops them from the album', async () => {
      await openAlbum(['a'])

      await session.trashCulled()

      expect(fake.trashCulled).toHaveBeenCalledWith('album-1', ['a'])
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['b'])
      expect(session.message).toBe("1 photo moved to Immich's trash.")
    })

    it('sends nothing when no photo is culled', async () => {
      await openAlbum([])

      await session.trashCulled()

      expect(fake.trashCulled).not.toHaveBeenCalled()
    })
  })

  describe('undoTrash', () => {
    beforeEach(async () => {
      fake.restore.mockResolvedValue()
      await openAlbum(['a'])
      await session.trashCulled()
    })

    it('restores what the last delete moved, and shows it again', async () => {
      expect(session.trashedIds).toEqual(['a'])

      await session.undoTrash()

      expect(fake.restore).toHaveBeenCalledWith(['a'])
      expect(session.state.album.photos.map(({ id }) => id)).toEqual(['a', 'b'])
      expect(session).toMatchObject({ trashedIds: [], isTrashing: false })
      expect(session.message).toBe("1 photo restored from Immich's trash.")
    })

    it('says so and can be tried again when restoring fails', async () => {
      fake.restore.mockRejectedValue(new Error('Immich said no'))

      await session.undoTrash()

      expect(session.trashedIds).toEqual(['a'])
      expect(session.message).toBe('The photos could not all be restored. Immich said no')
    })

    it('sends nothing once it is undone', async () => {
      await session.undoTrash()
      await session.undoTrash()

      expect(fake.restore).toHaveBeenCalledOnce()
    })

    it('keeps the last undo when a later delete moves nothing', async () => {
      await openAlbum(['a', 'b'])
      await session.trashCulled()
      fake.trashCulled.mockResolvedValue({ movedIds: [], keptIds: ['b'], failure: null })

      await session.trashCulled()

      expect(session.trashedIds).toEqual(['a'])
    })
  })
})

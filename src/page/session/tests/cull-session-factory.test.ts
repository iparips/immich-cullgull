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
})

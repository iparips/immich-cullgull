import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { CullSessionRepository } from '../cull-session-repository'
import { MarkSaver } from '../mark-saver'

describe('MarkSaver', () => {
  describe('when one photo is changed again before the first change is saved', () => {
    let fake: ReturnType<typeof aPageApi>
    let sessionRepository: CullSessionRepository

    const togglePick = (times: number) => {
      const saver = new MarkSaver(fake.api, sessionRepository)
      return Promise.all(Array.from({ length: times }, () => saver.toggle('a', 'picked')))
    }

    beforeEach(() => {
      fake = aPageApi()
      sessionRepository = new CullSessionRepository(vi.fn())
      sessionRepository.replaceAlbum({
        photos: [aPhoto({ id: 'a' })],
        pickedIds: [],
        culledIds: [],
        toArchiveIds: [],
        lookedAtIds: [],
        isTrashOn: true,
        fullSizePixelBudget: 9,
      })
    })

    it('goes back to what Immich holds when every change fails', async () => {
      fake.setMark.mockRejectedValue(new Error('Immich said no'))

      await togglePick(2)

      const { state, hasUnsavedMarks, message } = sessionRepository.get()
      expect(state.album.pickedIds).toEqual(new Set())
      expect(hasUnsavedMarks).toBe(false)
      expect(message).toBe('The change was not saved, so it is undone. Immich said no')
    })

    it('keeps the last change, and says nothing, when only an earlier one fails', async () => {
      fake.setMark.mockRejectedValueOnce(new Error('Immich said no')).mockResolvedValue()

      await togglePick(3)

      const { state, message } = sessionRepository.get()
      expect(state.album.pickedIds).toEqual(new Set(['a']))
      expect(message).toBeNull()
    })
  })
})

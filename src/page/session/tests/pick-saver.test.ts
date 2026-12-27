import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { CullSessionRepository } from '../cull-session-repository'
import { PickSaver } from '../pick-saver'

describe('PickSaver', () => {
  describe('when one photo is changed again before the first change is saved', () => {
    let fake: ReturnType<typeof aPageApi>
    let sessionRepository: CullSessionRepository

    const setPickedInTurn = (changes: boolean[]) => {
      const saver = new PickSaver(fake.api, sessionRepository)
      return Promise.all(changes.map((isPicked) => saver.setPicked('a', isPicked)))
    }

    beforeEach(() => {
      fake = aPageApi()
      sessionRepository = new CullSessionRepository(vi.fn())
      sessionRepository.replaceAlbum({
        photos: [aPhoto({ id: 'a' })],
        pickedIds: [],
        lookedAtIds: [],
        isTrashOn: true,
        fullSizePixelBudget: 9,
      })
    })

    it('goes back to what Immich holds when every change fails', async () => {
      fake.setPicked.mockRejectedValue(new Error('Immich said no'))

      await setPickedInTurn([true, false])

      const { state, hasUnsavedPicks, message } = sessionRepository.get()
      expect(state.album.pickedIds).toEqual(new Set())
      expect(hasUnsavedPicks).toBe(false)
      expect(message).toBe('The pick was not saved, so it is undone. Immich said no')
    })

    it('keeps the last change, and says nothing, when only an earlier one fails', async () => {
      fake.setPicked.mockRejectedValueOnce(new Error('Immich said no')).mockResolvedValue()

      await setPickedInTurn([true, false, true])

      const { state, message } = sessionRepository.get()
      expect(state.album.pickedIds).toEqual(new Set(['a']))
      expect(message).toBeNull()
    })
  })
})

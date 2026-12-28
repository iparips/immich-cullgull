import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { CullSessionRepository } from '../cull-session-repository'
import { MarkSaver } from '../mark-saver'

describe('MarkSaver', () => {
  let fake: ReturnType<typeof aPageApi>
  let sessionRepository: CullSessionRepository

  const open = (
    marks: { [key in 'pickedIds' | 'culledIds' | 'toArchiveIds']?: string[] },
    isFavourite: boolean,
  ) =>
    sessionRepository.replaceAlbum({
      photos: [aPhoto({ id: 'a', isFavourite })],
      pickedIds: [],
      culledIds: [],
      toArchiveIds: [],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
      ...marks,
    })

  beforeEach(() => {
    fake = aPageApi()
    sessionRepository = new CullSessionRepository(vi.fn())
  })

  describe('when one photo is changed again before the first change is saved', () => {
    const togglePick = (times: number) => {
      const saver = new MarkSaver(fake.api, sessionRepository)
      return Promise.all(Array.from({ length: times }, () => saver.toggle('a', 'picked')))
    }

    beforeEach(() => open({}, false))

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

  describe('toggleFavourite', () => {
    let saved: unknown[][]

    const toggleFavourite = () => new MarkSaver(fake.api, sessionRepository).toggleFavourite('a')
    const getShown = () => {
      const { album } = sessionRepository.get().state
      return { mark: album.getMark('a'), isFavourite: album.isFavourite('a') }
    }

    beforeEach(() => {
      saved = []
      fake.setMark.mockImplementation((...args) => Promise.resolve(void saved.push(args)))
      fake.setFavourite.mockImplementation((...args) => Promise.resolve(void saved.push(args)))
    })

    it('picks a culled photo it makes a favourite, at once, and saves the pick first', async () => {
      open({ culledIds: ['a'] }, false)

      const saving = toggleFavourite()

      expect(getShown()).toEqual({ mark: 'picked', isFavourite: true })
      await saving
      expect(saved).toEqual([
        ['a', 'picked'],
        ['a', true],
      ])
    })

    it('keeps the pick of a photo that stops being a favourite, and saves the pick first', async () => {
      open({ pickedIds: ['a'] }, true)

      await toggleFavourite()

      expect(getShown()).toEqual({ mark: 'picked', isFavourite: false })
      expect(saved).toEqual([
        ['a', 'picked'],
        ['a', false],
      ])
    })

    it('saves the favourite alone for a photo marked to archive', async () => {
      open({ toArchiveIds: ['a'] }, true)

      await toggleFavourite()

      expect(getShown()).toEqual({ mark: 'to-archive', isFavourite: false })
      expect(saved).toEqual([['a', false]])
    })

    it('goes back to the old favourite, but keeps a pick that was saved, on a failure', async () => {
      open({}, false)
      fake.setFavourite.mockRejectedValue(new Error('Immich said no'))

      await toggleFavourite()

      expect(getShown()).toEqual({ mark: 'picked', isFavourite: false })
      expect(sessionRepository.get().message).toBe(
        'The change was not saved, so it is undone. Immich said no',
      )
    })

    it('goes back to the old favourite, and says why, though a later change to the mark is saved', async () => {
      open({}, false)
      fake.setFavourite.mockRejectedValue(new Error('Immich said no'))
      const saver = new MarkSaver(fake.api, sessionRepository)

      await Promise.all([saver.toggleFavourite('a'), saver.toggle('a', 'culled')])

      expect(getShown()).toEqual({ mark: 'culled', isFavourite: false })
      expect(sessionRepository.get().message).toBe(
        'The change was not saved, so it is undone. Immich said no',
      )
    })

    it('sends changes in the order made when the pick is taken off before it is saved', async () => {
      open({}, false)
      const saver = new MarkSaver(fake.api, sessionRepository)

      await Promise.all([saver.toggleFavourite('a'), saver.toggle('a', 'picked')])

      expect(getShown()).toEqual({ mark: 'none', isFavourite: true })
      expect(saved).toEqual([
        ['a', 'picked'],
        ['a', true],
        ['a', 'none'],
      ])
    })

    it('changes nothing while photos move', async () => {
      open({}, false)
      sessionRepository.change({ isMoving: true })

      await toggleFavourite()

      expect(getShown()).toEqual({ mark: 'none', isFavourite: false })
      expect(saved).toEqual([])
    })
  })
})

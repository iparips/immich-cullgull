import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import type { AlbumContents } from '../../../wire/models/album-contents'
import type { CullSession } from '../../session/cull-session'
import { useCullSession } from '../use-cull-session'

// Two bursts: a to c, then x and y a minute later.
const photos = ['a', 'b', 'c', 'x', 'y'].map((id, index) =>
  aPhoto({
    id,
    fileName: `${id}.jpg`,
    takenAt: new Date(Date.UTC(2026, 4, 1) + (index + (index > 2 ? 60 : 0)) * 1000).toISOString(),
  }),
)
const contents: AlbumContents = {
  photos,
  pickedIds: [],
  culledIds: [],
  archivedIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  fullSizePixelBudget: 9,
}

/** Runs the action, then lets every promise it set off finish. */
const settle = (actFn: () => void = () => {}) =>
  act(() => {
    actFn()
    return Promise.resolve()
  })

describe('useCullSession', () => {
  let fake: ReturnType<typeof aPageApi>
  let rendered: { current: CullSession | null }
  const getSession = () => rendered.current as CullSession
  const getAlbumIds = () => getSession().state.album.photos.map(({ id }) => id)

  const openAlbum = async (fields: Partial<AlbumContents> = {}) => {
    fake.readAlbum.mockResolvedValue({ ...contents, ...fields })
    rendered = renderHook(() => useCullSession(fake.api, 'album-1')).result
    await settle()
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbumNames.mockResolvedValue({ a: ['Photo Frame'] })
    fake.setMark.mockResolvedValue()
    fake.markLookedAt.mockResolvedValue()
  })

  describe('opening an album', () => {
    it('is null until its photos arrive, then has names once they arrive', async () => {
      const names = Promise.withResolvers<Record<string, string[]>>()
      fake.readOtherAlbumNames.mockReturnValue(names.promise)
      fake.readAlbum.mockResolvedValue(contents)
      rendered = renderHook(() => useCullSession(fake.api, 'album-1')).result
      expect(rendered.current).toBeNull()

      await settle()
      expect(getSession()).toMatchObject({ otherAlbumNames: null, fullSizePixelBudget: 9 })
      expect(getAlbumIds()).toEqual(['a', 'b', 'c', 'x', 'y'])

      await settle(() => names.resolve({ a: ['Photo Frame'] }))
      expect(getSession().otherAlbumNames).toEqual({ a: ['Photo Frame'] })
    })

    it('keeps the names null and says so when they cannot be read', async () => {
      fake.readOtherAlbumNames.mockRejectedValue(new Error('Immich said no'))

      await openAlbum()

      expect(getSession().otherAlbumNames).toBeNull()
      expect(getSession().message).toBe(
        'Other albums could not be read, so nothing can be deleted. Reload the page. Immich said no',
      )
    })

    it('says so when the album cannot be read', async () => {
      fake.readAlbum.mockRejectedValue(new Error('Immich said no'))
      rendered = renderHook(() => useCullSession(fake.api, 'album-1')).result
      await settle()

      expect(getSession().message).toBe('The album could not be opened. Immich said no')
    })
  })

  describe('picking', () => {
    it('shows the pick at once, and has unsaved marks until it is saved', async () => {
      const saving = Promise.withResolvers<void>()
      fake.setMark.mockReturnValue(saving.promise)
      await openAlbum()

      act(() => void getSession().toggleMark('a', 'picked'))
      expect(getSession().state.album.pickedIds).toEqual(new Set(['a']))
      expect(getSession().hasUnsavedMarks).toBe(true)

      await settle(() => saving.resolve())
      expect(fake.setMark).toHaveBeenCalledWith('a', 'picked')
      expect(getSession().hasUnsavedMarks).toBe(false)
    })

    it('sends a pick and its undoing one after the other', async () => {
      const saving = Promise.withResolvers<void>()
      fake.setMark.mockReturnValueOnce(saving.promise)
      await openAlbum()

      await settle(() => {
        void getSession().toggleMark('a', 'picked')
        void getSession().toggleMark('a', 'picked')
      })
      expect(fake.setMark.mock.calls).toEqual([['a', 'picked']])

      await settle(() => saving.resolve())
      expect(fake.setMark.mock.calls).toEqual([
        ['a', 'picked'],
        ['a', 'none'],
      ])
    })

    it('undoes the pick and says so when saving it fails', async () => {
      fake.setMark.mockRejectedValue(new Error('Immich said no'))
      await openAlbum()

      await act(() => getSession().toggleMark('a', 'picked'))

      expect(getSession().state.album.pickedIds).toEqual(new Set())
      expect(getSession().hasUnsavedMarks).toBe(false)
      expect(getSession().message).toBe('The change was not saved, so it is undone. Immich said no')
    })
  })

  describe('moving on', () => {
    const group = () => act(() => getSession().update((state) => state.groupByTime(10)))

    it("sends the group's photos as looked at and selects the next group", async () => {
      await openAlbum()
      group()

      await act(() => getSession().moveOn())

      expect(fake.markLookedAt).toHaveBeenCalledWith(['a', 'b', 'c'])
      expect(getSession().state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
    })

    it('still moves on, and says the group will be offered again, when saving fails', async () => {
      fake.markLookedAt.mockRejectedValue(new Error('disk full'))
      await openAlbum()
      group()

      await act(() => getSession().moveOn())

      expect(getSession().state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
      expect(getSession().message).toBe(
        'That group will be offered again, since it was not saved as looked at. disk full',
      )
    })

    it('sends nothing when no group is selected', async () => {
      await openAlbum()

      await act(() => getSession().moveOn())

      expect(fake.markLookedAt).not.toHaveBeenCalled()
    })
  })

  describe('trashing', () => {
    const openWithPick = async () => {
      await openAlbum({ pickedIds: ['b', 'y'] })
      act(() => getSession().update((state) => state.groupByHand(['a', 'b', 'c'])))
      act(() => getSession().update((state) => state.groupByTime(10)))
    }

    it("sends a group's unpicked photos and its keepers, then moves on, when all moved", async () => {
      fake.trash.mockResolvedValue({ movedIds: ['a', 'c'], keptIds: [], failure: null })
      await openWithPick()

      await act(() => getSession().trashRestOfGroup())

      expect(fake.trash).toHaveBeenCalledWith('album-1', { photoIds: ['a', 'c'], keeperIds: ['b'] })
      expect(fake.markLookedAt).toHaveBeenCalledWith(['a', 'b', 'c'])
      expect(getAlbumIds()).toEqual(['b', 'x', 'y'])
      expect(getSession().state.groups).toEqual([])
      expect(getSession().message).toBe("2 photos moved to Immich's trash.")
    })

    it('stays on the group, reloads the album and names what was kept when some are', async () => {
      fake.trash.mockResolvedValue({ movedIds: ['a'], keptIds: ['c'], failure: 'Immich said no' })
      await openWithPick()
      fake.readAlbum.mockResolvedValue({ ...contents, photos: photos.slice(1), pickedIds: ['b'] })

      await act(() => getSession().trashRestOfGroup())

      expect(fake.markLookedAt).not.toHaveBeenCalled()
      expect(getSession().state.getCurrentGroup()?.photoIds).toEqual(['b', 'c'])
      expect(getSession().state.album.pickedIds).toEqual(new Set(['b']))
      expect(getSession().message).toBe(
        "1 photo moved to Immich's trash. 1 photo still in the album: c.jpg. Immich said no",
      )
    })

    it('says to reload, having dropped what moved, when the album cannot be read again', async () => {
      fake.trash.mockResolvedValue({ movedIds: ['a'], keptIds: ['c'], failure: null })
      await openWithPick()
      fake.readAlbum.mockRejectedValue(new Error('gone'))

      await act(() => getSession().trashRestOfGroup())

      expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
      expect(getSession().message).toBe(
        "The album could not be read again. Reload the page. 1 photo moved to Immich's trash. 1 photo still in the album: c.jpg.",
      )
    })

    it('says why, and reloads the album, when the server refuses', async () => {
      fake.trash.mockRejectedValue(new Error('Trash is off.'))
      await openWithPick()

      await act(() => getSession().trashRestOfGroup())

      expect(fake.readAlbum).toHaveBeenCalledTimes(2)
      expect(getSession().message).toBe('Trash is off.')
      expect(getSession().isTrashing).toBe(false)
    })

    it('ignores every other change until the trash is done', async () => {
      const trashing = Promise.withResolvers<never>()
      fake.trash.mockReturnValue(trashing.promise)
      await openWithPick()
      act(() => void getSession().trashRestOfGroup())
      const { state } = getSession()

      await settle(() => {
        void getSession().trashRestOfGroup()
        void getSession().toggleMark('a', 'picked')
        void getSession().moveOn()
        getSession().update((current) => current.groupByHand(['x', 'y']))
      })

      expect(getSession().isTrashing).toBe(true)
      expect(getSession().state).toBe(state)
      expect(fake.trash).toHaveBeenCalledOnce()
    })

    it('ignores a pick while the album is read again, since the answer would undo it', async () => {
      const reloading = Promise.withResolvers<AlbumContents>()
      fake.trash.mockResolvedValue({ movedIds: [], keptIds: ['a'], failure: 'Immich said no' })
      await openWithPick()
      fake.readAlbum.mockReturnValue(reloading.promise)

      await settle(() => void getSession().trashRestOf(['a', 'b']))
      await settle(() => void getSession().toggleMark('c', 'picked'))
      expect(fake.setMark).not.toHaveBeenCalled()

      await settle(() => reloading.resolve(contents))
      expect(getSession().isTrashing).toBe(false)
    })

    it('sends nothing for a group with no pick', async () => {
      await openAlbum()
      act(() => getSession().update((state) => state.groupByTime(10)))

      await act(() => getSession().trashRestOfGroup())

      expect(fake.trash).not.toHaveBeenCalled()
    })

    it('sends nothing for a group when none is selected', async () => {
      await openAlbum({ pickedIds: ['b'] })

      await act(() => getSession().trashRestOfGroup())

      expect(fake.trash).not.toHaveBeenCalled()
    })

    it('sends the unpicked among the photos given, with their picks, and stays on the group', async () => {
      fake.trash.mockResolvedValue({ movedIds: ['a'], keptIds: [], failure: null })
      await openWithPick()

      await act(() => getSession().trashRestOf(['a', 'b']))

      expect(fake.trash).toHaveBeenCalledWith('album-1', { photoIds: ['a'], keeperIds: ['b'] })
      expect(getAlbumIds()).toEqual(['b', 'c', 'x', 'y'])
      expect(fake.markLookedAt).not.toHaveBeenCalled()
    })
  })
})

import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { AlbumContents } from '../../../wire/models/album-contents'
import type { OtherAlbumsByPhoto } from '../../../wire/models/other-albums'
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
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

const PHOTO_FRAME = { id: 'album-2', name: 'Photo Frame' }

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
    fake.readOtherAlbums.mockResolvedValue({ a: [PHOTO_FRAME] })
    fake.setMark.mockResolvedValue()
    fake.markLookedAt.mockResolvedValue()
  })

  describe('opening an album', () => {
    it('is null until its photos arrive, then has the other albums once they arrive', async () => {
      const reading = Promise.withResolvers<OtherAlbumsByPhoto>()
      fake.readOtherAlbums.mockReturnValue(reading.promise)
      fake.readAlbum.mockResolvedValue(contents)
      rendered = renderHook(() => useCullSession(fake.api, 'album-1')).result
      expect(rendered.current).toBeNull()

      await settle()
      expect(getSession()).toMatchObject({ otherAlbums: null, fullSizePixelBudget: 9 })
      expect(getAlbumIds()).toEqual(['a', 'b', 'c', 'x', 'y'])

      await settle(() => reading.resolve({ a: [PHOTO_FRAME] }))
      expect(getSession().otherAlbums).toEqual({ a: [PHOTO_FRAME] })
    })

    it.each([true, false])('says whether there is a Mistral key: %s', async (hasMistralKey) => {
      await openAlbum({ hasMistralKey })

      expect(getSession().hasMistralKey).toBe(hasMistralKey)
    })

    it('keeps the other albums null and says so when they cannot be read', async () => {
      fake.readOtherAlbums.mockRejectedValue(new Error('Immich said no'))

      await openAlbum()

      expect(getSession()).toMatchObject({ otherAlbums: null, hasOtherAlbumsFailed: true })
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

      await act(() => getSession().moveOn(getSession().state.groups[0].id))

      expect(fake.markLookedAt).toHaveBeenCalledWith(['a', 'b', 'c'])
      expect(getSession().state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
    })

    it('still moves on, and says the group will be offered again, when saving fails', async () => {
      fake.markLookedAt.mockRejectedValue(new Error('disk full'))
      await openAlbum()
      group()

      await act(() => getSession().moveOn(getSession().state.groups[0].id))

      expect(getSession().state.getCurrentGroup()?.photoIds).toEqual(['x', 'y'])
      expect(getSession().message).toBe(
        'That group will be offered again, since it was not saved as looked at. disk full',
      )
    })

    it('sends nothing when the group has gone', async () => {
      await openAlbum()

      await act(() => getSession().moveOn('gone'))

      expect(fake.markLookedAt).not.toHaveBeenCalled()
    })
  })
})

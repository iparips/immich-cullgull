import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import type { AlbumContents } from '../../../wire/models/album-contents'
import type { CullSession } from '../../session/cull-session'
import { useCullSession } from '../use-cull-session'

const contents: AlbumContents = {
  photos: ['a', 'b', 'x', 'y'].map((id) => aPhoto({ id })),
  pickedIds: ['x'],
  culledIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

describe('the groups of an open album', () => {
  let fake: ReturnType<typeof aPageApi>
  let rendered: { current: CullSession | null }
  const getSession = () => rendered.current as CullSession
  const getGroupedIds = () => getSession().state.groups.map(({ photoIds }) => photoIds)

  const openAlbum = async () => {
    rendered = renderHook(() => useCullSession(fake.api, 'album-1')).result
    await act(() => Promise.resolve())
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue(contents)
    fake.readOtherAlbums.mockResolvedValue({})
    fake.markLookedAt.mockResolvedValue()
  })

  describe('when the group named is not the selected one', () => {
    beforeEach(async () => {
      await openAlbum()
      act(() =>
        getSession().update((state) => {
          const grouped = state.groupByHand(['a', 'b']).groupByHand(['x', 'y'])
          return grouped.selectGroup(grouped.groups[0].id)
        }),
      )
    })

    it("sends the named group's photos as looked at", async () => {
      await act(() => getSession().moveOn(getSession().state.groups[1].id))

      expect(fake.markLookedAt).toHaveBeenCalledExactlyOnceWith(['x', 'y'])
      expect(getGroupedIds()).toEqual([['a', 'b']])
    })

    it("sends the named group's unpicked photos, and drops that group", async () => {
      const moved = { trashedIds: ['y'], archivedIds: [], keptIds: [], failure: null }
      fake.applyMarks.mockResolvedValue(moved)

      await act(() => getSession().trashGroupUnpicked(getSession().state.groups[1].id))

      expect(fake.applyMarks).toHaveBeenCalledExactlyOnceWith('album-1', {
        trashIds: ['y'],
        keeperIds: ['x'],
        trashesUnpicked: true,
      })
      expect(getGroupedIds()).toEqual([['a', 'b']])
    })
  })
})

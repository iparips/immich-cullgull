import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhotoGroup } from '../../../rules'
import { aGroup } from '../../../testUtils/a-group'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import type { AlbumContents } from '../../../wire/models/album-contents'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { CullSession } from '../../session/cull-session'
import { GroupRepository } from '../../session/group-repository'
import { useCullSession } from '../use-cull-session'

const contents: AlbumContents = {
  // A minute apart, in this order.
  photos: ['a', 'b', 'x', 'y'].map((id, minute) =>
    aPhoto({ id, takenAt: `2026-05-01T10:0${minute}:00.000Z` }),
  ),
  pickedIds: ['x'],
  culledIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

const moved: MoveOutcome = { trashedIds: ['y'], archivedIds: [], keptIds: [], failure: null }

// As another tab of the browser would read and write them.
const openStore = () => new GroupRepository('album-1', new AbortController().signal)
const readStored = () => openStore().read()
const store = (...groups: PhotoGroup[]) => openStore().save(groups)

describe('the groups of an open album', () => {
  let fake: ReturnType<typeof aPageApi>
  let rendered: { current: CullSession | null }
  const getSession = () => rendered.current as CullSession
  const getGroupedIds = () => getSession().state.groups.map(({ photoIds }) => photoIds)

  const openAlbum = async () => {
    const { result, unmount } = renderHook(() => useCullSession(fake.api, 'album-1'))
    rendered = result
    await act(() => Promise.resolve())
    return unmount
  }

  const group = (...photoIds: string[]) =>
    act(() => getSession().update((state) => state.groupByHand(photoIds)))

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
  describe('when groups were kept from an earlier visit', () => {
    it('has them once the album is read, with none selected', async () => {
      const groups = [
        aGroup({ photoIds: ['a', 'b'], isMadeByHand: true }),
        aGroup({ photoIds: ['x', 'y'] }),
      ]
      store(...groups)

      await openAlbum()

      expect(getSession().isAlbumRead).toBe(true)
      expect(getSession().state.groups).toEqual(groups)
      expect(getSession().state.currentIndex).toBeNull()
    })

    it('leaves out a photo that has gone from the album, in the stored groups too', async () => {
      store(aGroup({ photoIds: ['a', 'b', 'gone'], id: 'group-1' }))

      await openAlbum()

      expect(getGroupedIds()).toEqual([['a', 'b']])
      expect(readStored()).toEqual([aGroup({ photoIds: ['a', 'b'], id: 'group-1' })])
    })

    it('has them oldest first, though they were stored newest first', async () => {
      store(aGroup({ photoIds: ['x', 'y'] }), aGroup({ photoIds: ['a', 'b'] }))

      await openAlbum()

      expect(getGroupedIds()).toEqual([
        ['a', 'b'],
        ['x', 'y'],
      ])
    })

    it('leaves them stored when the album cannot be read', async () => {
      store(aGroup())
      fake.readAlbum.mockRejectedValue(new Error('Immich said no'))

      await openAlbum()
      act(() => getSession().update((state) => state))

      expect(getSession().isAlbumRead).toBe(false)
      expect(readStored()).toEqual([aGroup()])
    })
  })

  describe('storing them', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('stores a group once photos are grouped', async () => {
      await openAlbum()

      group('a', 'b')

      expect(readStored()).toEqual(getSession().state.groups)
      expect(getGroupedIds()).toEqual([['a', 'b']])
    })

    it('removes a group from the stored ones once it is finished', async () => {
      store(aGroup({ photoIds: ['a', 'b'] }), aGroup({ photoIds: ['x', 'y'] }))
      await openAlbum()

      await act(() => getSession().moveOn('a-b'))

      expect(readStored()).toEqual([aGroup({ photoIds: ['x', 'y'] })])
    })

    it('leaves them as another tab wrote them when a photo is picked', async () => {
      fake.setMark.mockResolvedValue()
      store(aGroup())
      await openAlbum()
      const others = [aGroup({ photoIds: ['x', 'y'] })]
      store(...others)

      await act(() => getSession().toggleMark('a', 'picked'))

      expect(readStored()).toEqual(others)
    })

    it('says once that a reload will lose them when the browser refuses, and has them', async () => {
      await openAlbum()
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new Error('Storage is off')
      })

      group('a', 'b')
      group('x', 'y')

      expect(getGroupedIds()).toHaveLength(2)
      expect(getSession().message).toBe(
        'The groups could not be kept in this browser, so a reload will lose them.',
      )
    })

    it('leaves them as they were when a delete ends after the album was closed', async () => {
      const trashing = Promise.withResolvers<MoveOutcome>()
      fake.applyMarks.mockReturnValue(trashing.promise)
      store(aGroup({ photoIds: ['x', 'y'] }))
      const closeAlbum = await openAlbum()
      const moving = getSession().trashGroupUnpicked('x-y')

      closeAlbum()
      trashing.resolve(moved)
      await moving

      expect(fake.markLookedAt).toHaveBeenCalledWith(['x', 'y'])
      expect(readStored()).toEqual([aGroup({ photoIds: ['x', 'y'] })])
    })
  })
})

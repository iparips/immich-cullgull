import { describe, expect, it } from 'vitest'
import { aGroup } from '../../testUtils/a-group'
import { aPhoto } from '../../testUtils/a-photo'
import { CullAlbum } from '../cull-album'
import { CullState } from '../cull-state'
import { PhotoGroup } from '../photo-group'

const START = Date.UTC(2026, 4, 1)
const at = (id: string, seconds: number) =>
  aPhoto({ id, takenAt: new Date(START + seconds * 1000).toISOString() })
// Two bursts, a minute apart.
const photos = [at('a', 0), at('b', 1), at('c', 2), at('x', 60), at('y', 61)]
const album = new CullAlbum(photos, new Set(), new Set())
const aState = (groups: PhotoGroup[], currentIndex: number | null = null) =>
  new CullState(album, groups, currentIndex)
const getGroupedIds = ({ groups }: CullState) => groups.map(({ photoIds }) => photoIds)

describe('CullState', () => {
  describe('groupByTime', () => {
    it('groups by time and selects the first group when nothing is culled yet', () => {
      const state = aState([]).groupByTime(10)

      expect(getGroupedIds(state)).toEqual([
        ['a', 'b', 'c'],
        ['x', 'y'],
      ])
      expect(state.currentIndex).toBe(0)
    })

    it('replaces an earlier time group', () => {
      const state = aState([aGroup({ photoIds: ['a', 'x'] })]).groupByTime(1)

      expect(getGroupedIds(state)).toEqual([
        ['a', 'b', 'c'],
        ['x', 'y'],
      ])
    })

    it('keeps a group made by hand, and offers its photos in no other group', () => {
      const byHand = aGroup({ photoIds: ['c', 'x'], isMadeByHand: true })

      const state = aState([byHand]).groupByTime(10)

      expect(getGroupedIds(state)).toEqual([
        ['a', 'b'],
        ['c', 'x'],
      ])
    })

    it('can group an ungrouped photo again', () => {
      const grouped = aState([]).groupByTime(10)
      const ungrouped = grouped.replaceCurrentGroup(grouped.groups[0].remove(['a']))

      expect(getGroupedIds(ungrouped.groupByTime(10))[0]).toEqual(['a', 'b', 'c'])
    })

    it('has no groups and selects none when no photos are close together', () => {
      expect(aState([aGroup()], 0).groupByTime(0.5)).toEqual(new CullState(album, [], null))
    })
  })

  describe('groupByHand', () => {
    it('moves photos already in another group to the new one, and selects none', () => {
      const state = aState([aGroup({ photoIds: ['a', 'b', 'c'] })], 0).groupByHand(['x', 'c'])

      expect(state).toEqual(
        new CullState(
          album,
          [
            new PhotoGroup(['a', 'b'], new Set(), false),
            new PhotoGroup(['c', 'x'], new Set(), true),
          ],
          null,
        ),
      )
    })

    it('drops the other group when it is left with one photo', () => {
      const state = aState([aGroup({ photoIds: ['a', 'b'] })]).groupByHand(['b', 'c'])

      expect(getGroupedIds(state)).toEqual([['b', 'c']])
    })

    it('leaves videos out, and makes no group from fewer than two photos', () => {
      const video = aPhoto({ id: 'video', isVideo: true })
      const state = new CullState(new CullAlbum([...photos, video], new Set(), new Set()), [], null)

      expect(getGroupedIds(state.groupByHand(['a', 'b', 'video']))).toEqual([['a', 'b']])
      expect(state.groupByHand(['a', 'video'])).toBe(state)
    })
  })

  it('selects the group given to selectGroup', () => {
    expect(aState([aGroup(), aGroup()], 0).selectGroup(1).currentIndex).toBe(1)
  })

  describe('moveOn', () => {
    const second = aGroup({ photoIds: ['x', 'y'] })

    it('marks hidden and shown photos looked at, and selects the next when more groups follow', () => {
      const first = aGroup({ photoIds: ['a', 'b'], hiddenIds: ['b'] })

      const state = aState([first, second], 0).moveOn()

      expect(state).toEqual(
        new CullState(new CullAlbum(photos, new Set(), new Set(['a', 'b'])), [second], 0),
      )
    })

    it('selects none after the last group', () => {
      expect(aState([aGroup(), second], 1).moveOn().currentIndex).toBeNull()
    })

    it('leaves a photo that was ungrouped not looked at', () => {
      const group = aGroup({ photoIds: ['a', 'b', 'c'] })

      const state = aState([group], 0)
        .replaceCurrentGroup(group.remove(['c']))
        .moveOn()

      expect(state.album.lookedAtIds).toEqual(new Set(['a', 'b']))
    })

    it('changes nothing when no group is selected', () => {
      const state = aState([second])

      expect(state.moveOn()).toBe(state)
    })
  })

  it('changes only the current group on replaceCurrentGroup', () => {
    const [first, second, changed] = [['a'], ['b'], ['c']].map((photoIds) => aGroup({ photoIds }))

    expect(aState([first, second], 1).replaceCurrentGroup(changed)).toEqual(
      new CullState(album, [first, changed], 1),
    )
  })

  describe('replaceAlbum', () => {
    const first = aGroup({ photoIds: ['a', 'b'] })
    const second = aGroup({ photoIds: ['x', 'y'] })

    it('drops a photo that has gone from the album from its group', () => {
      const smaller = album.remove(['b'])

      expect(aState([first, second]).replaceAlbum(smaller)).toEqual(
        new CullState(smaller, [new PhotoGroup(['a'], new Set(), false), second], null),
      )
    })

    it('drops a group that has gone whole, and keeps the same group selected', () => {
      const smaller = album.remove(['a', 'b'])

      expect(aState([first, second], 1).replaceAlbum(smaller)).toEqual(
        new CullState(smaller, [second], 0),
      )
    })
  })

  it("finds a photo's group with findGroupIndex, or null when it has none", () => {
    const state = aState([aGroup({ photoIds: ['a', 'b'] }), aGroup({ photoIds: ['x', 'y'] })])

    expect(['x', 'c'].map((id) => state.findGroupIndex(id))).toEqual([1, null])
  })

  it.each([
    ['the current group', 1, 'a', 1],
    ["the photo's group when none is current", null, 'x', 1],
    ['the first when the photo is in none', null, 'c', 0],
    ['the first when there is no photo', null, null, 0],
  ])('returns %s from findGroupIndexToCompare', (_, currentIndex, photoId, expected) => {
    const groups = [aGroup({ photoIds: ['a', 'b'] }), aGroup({ photoIds: ['x', 'y'] })]

    expect(aState(groups, currentIndex).findGroupIndexToCompare(photoId)).toBe(expected)
  })

  it('returns null from findGroupIndexToCompare when there are no groups', () => {
    expect(aState([]).findGroupIndexToCompare('a')).toBeNull()
  })

  it('returns null from getCurrentGroup when none is selected', () => {
    expect(aState([aGroup()]).getCurrentGroup()).toBeNull()
  })
})

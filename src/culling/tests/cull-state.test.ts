import { describe, expect, it } from 'vitest'
import { aGroup } from '../../testUtils/a-group'
import { aPhoto } from '../../testUtils/a-photo'
import { CullAlbum } from '../cull-album'
import { PhotoMarks } from '../photo-marks'
import { CullState } from '../cull-state'
import { PhotoGroup } from '../photo-group'

const START = Date.UTC(2026, 4, 1)
const at = (id: string, seconds: number) =>
  aPhoto({ id, takenAt: new Date(START + seconds * 1000).toISOString() })
// Two bursts, a minute apart.
const photos = [at('a', 0), at('b', 1), at('c', 2), at('x', 60), at('y', 61)]
const album = new CullAlbum(photos, PhotoMarks.build(), new Set())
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
          [new PhotoGroup(['a', 'b'], false), new PhotoGroup(['c', 'x'], true)],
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
      const state = new CullState(
        new CullAlbum([...photos, video], PhotoMarks.build(), new Set()),
        [],
        null,
      )

      expect(getGroupedIds(state.groupByHand(['a', 'b', 'video']))).toEqual([['a', 'b']])
      expect(state.groupByHand(['a', 'video'])).toBe(state)
    })
  })

  it('selects the group given to selectGroup', () => {
    expect(aState([aGroup(), aGroup()], 0).selectGroup(1).currentIndex).toBe(1)
  })

  describe('moveOn', () => {
    const second = aGroup({ photoIds: ['x', 'y'] })

    it('marks its photos looked at, and selects the next when more groups follow', () => {
      const first = aGroup({ photoIds: ['a', 'b'] })

      const state = aState([first, second], 0).moveOn()

      expect(state).toEqual(
        new CullState(new CullAlbum(photos, PhotoMarks.build(), new Set(['a', 'b'])), [second], 0),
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

  describe('replaceCurrentGroup with an empty group', () => {
    const [first, second] = [['a'], ['b']].map((photoIds) => aGroup({ photoIds }))
    const empty = aGroup({ photoIds: [] })

    it.each([
      ['selects the next', 0, [second], 0],
      ['selects none after the last', 1, [first], null],
    ])('drops it and %s', (_, currentIndex, groups, expectedIndex) => {
      expect(aState([first, second], currentIndex).replaceCurrentGroup(empty)).toEqual(
        new CullState(album, groups, expectedIndex),
      )
    })
  })

  describe('replaceAlbum', () => {
    const first = aGroup({ photoIds: ['a', 'b'] })
    const second = aGroup({ photoIds: ['x', 'y'] })

    it('drops a photo that has gone from the album from its group', () => {
      const smaller = album.remove(['b'])

      expect(aState([first, second]).replaceAlbum(smaller)).toEqual(
        new CullState(smaller, [new PhotoGroup(['a'], false), second], null),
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

  describe('findGroupToOpen', () => {
    const groups = [['b'], ['x', 'z'], ['y']].map((photoIds) => aGroup({ photoIds }))
    const wide = new CullAlbum(
      ['a', 'b', 'c', 'x', 'y', 'z'].map((id) => aPhoto({ id })),
      PhotoMarks.build(),
      new Set(),
    )
    const findIndex = (photoId: string | null, currentIndex: number | null = null) =>
      new CullState(wide, groups, currentIndex).findGroupToOpen(photoId)

    it('finds the selected group, though the photo is in another', () => {
      expect(findIndex('b', 1)).toBe(1)
    })

    it.each([
      ['the group that holds the photo, though one starts after it', 'z', 1],
      ['the first group that starts after the photo', 'c', 1],
      ['the first group when there is no photo', null, 0],
    ])('finds %s when none is selected', (_, photoId, expected) => {
      expect(findIndex(photoId)).toBe(expected)
    })

    it('finds the first group when none starts after the photo', () => {
      const early = new CullState(wide, groups.slice(0, 1), null)

      expect(early.findGroupToOpen('c')).toBe(0)
    })

    it('finds null when there are no groups', () => {
      expect(new CullState(wide, [], null).findGroupToOpen('a')).toBeNull()
    })
  })

  it('returns null from getCurrentGroup when none is selected', () => {
    expect(aState([aGroup()]).getCurrentGroup()).toBeNull()
  })

  describe('sortPhotos', () => {
    const dated = ['a', 'b', 'c', 'd'].map((id, day) =>
      aPhoto({ id, takenAt: `2026-05-0${day + 1}T10:00:00.000Z` }),
    )
    const groups = [new PhotoGroup(['a', 'b'], true), new PhotoGroup(['c', 'd'], true)]
    const datedAlbum = new CullAlbum(dated, PhotoMarks.build(), new Set())

    it('puts the groups in the new order, with the same one selected', () => {
      const sorted = new CullState(datedAlbum, groups, 0).sortPhotos('newest')

      expect(sorted.groups).toEqual([groups[1], groups[0]])
      expect(sorted.getCurrentGroup()).toBe(groups[0])
    })

    it('selects no group when none was selected', () => {
      expect(new CullState(datedAlbum, groups, null).sortPhotos('newest').currentIndex).toBeNull()
    })
  })
})

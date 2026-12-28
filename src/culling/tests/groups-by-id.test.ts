import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aGroup } from '../../testUtils/a-group'

const first = aGroup({ photoIds: ['a', 'b'] })
const second = aGroup({ photoIds: ['c', 'd'] })
const aState = (currentIndex: number | null) =>
  aCullState({ groups: [first, second], currentIndex })

describe('CullState, by group ID', () => {
  describe('findGroup', () => {
    it('returns the group with that id', () => {
      expect(aState(null).findGroup(second.id)).toBe(second)
    })

    it('returns null when it has gone', () => {
      expect(aState(null).findGroup('gone')).toBeNull()
    })
  })

  describe('findGroupsOf', () => {
    it('returns each group once for two photos in one and one in another', () => {
      expect(aState(null).findGroupsOf(['a', 'b', 'd'])).toEqual([first, second])
    })

    it('returns none for photos in no group', () => {
      expect(aState(null).findGroupsOf(['ungrouped'])).toEqual([])
    })
  })

  describe('deleteGroupsOf', () => {
    const third = aGroup({ photoIds: ['x', 'y'] })
    const deleteFrom = (currentIndex: number | null, photoIds: string[]) =>
      aCullState({ groups: [first, second, third], currentIndex }).deleteGroupsOf(photoIds)

    it('drops the groups of the photos, and marks none looked at', () => {
      expect(deleteFrom(null, ['a', 'x'])).toEqual(aCullState({ groups: [second] }))
    })

    it('keeps another group selected at its new place', () => {
      expect(deleteFrom(2, ['a']).currentIndex).toBe(1)
    })

    it('selects none when the selected one is dropped', () => {
      expect(deleteFrom(1, ['c']).currentIndex).toBeNull()
    })
  })

  describe('replaceGroup', () => {
    it('changes only the one with that id', () => {
      const wide = aGroup({ photoIds: ['c', 'd', 'x'] })
      const changed = wide.remove(['d'])

      const state = aCullState({ groups: [first, wide], currentIndex: 0 }).replaceGroup(changed)

      expect(state).toEqual(aCullState({ groups: [first, changed], currentIndex: 0 }))
    })

    it.each([
      ['selects the next', first, [second], 0],
      ['selects none after the last', second, [first], null],
    ])(
      'drops one left with one photo, marks nothing looked at and %s',
      (_, group, groups, currentIndex) => {
        const selected = aState(null).selectGroup(group.id)

        const state = selected.replaceGroup(group.remove(group.photoIds.slice(1)))

        expect(state).toEqual(aCullState({ groups, currentIndex }))
      },
    )

    it('changes nothing when the group has gone', () => {
      const state = aState(0)

      expect(state.replaceGroup(aGroup({ id: 'gone' }))).toBe(state)
    })
  })
})

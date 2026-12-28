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

  describe('replaceGroup', () => {
    it('changes only the one with that id', () => {
      const changed = second.remove(['d'])

      const state = aState(0).replaceGroup(changed)

      expect(state).toEqual(aCullState({ groups: [first, changed], currentIndex: 0 }))
    })

    it.each([
      ['selects the next', first, [second], 0],
      ['selects none after the last', second, [first], null],
    ])(
      'drops one whose last photo was taken out, marks nothing looked at and %s',
      (_, group, groups, currentIndex) => {
        const selected = aState(null).selectGroup(group.id)

        const state = selected.replaceGroup(group.remove(group.photoIds))

        expect(state).toEqual(aCullState({ groups, currentIndex }))
      },
    )

    it('changes nothing when the group has gone', () => {
      const state = aState(0)

      expect(state.replaceGroup(aGroup({ id: 'gone' }))).toBe(state)
    })
  })
})

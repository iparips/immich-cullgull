import { describe, expect, it } from 'vitest'
import { aGroup } from '../../testUtils/a-group'
import { GroupRest } from '../group-rest'

describe('GroupRest', () => {
  describe('buildFromGroup', () => {
    it('includes and counts an unpicked hidden photo', () => {
      const group = aGroup({ photoIds: ['a', 'b', 'c'], hiddenIds: ['c'] })

      expect(GroupRest.buildFromGroup(group, new Set(['a']))).toEqual(
        new GroupRest(['b', 'c'], 1, ['a']),
      )
    })

    it('makes a picked hidden photo a keeper and leaves it out of the count', () => {
      const group = aGroup({ photoIds: ['a', 'b'], hiddenIds: ['a'] })

      expect(GroupRest.buildFromGroup(group, new Set(['a']))).toEqual(
        new GroupRest(['b'], 0, ['a']),
      )
    })

    it('has an ungrouped photo in none of them', () => {
      const group = aGroup({ photoIds: ['a', 'b', 'c'], hiddenIds: ['c'] }).remove(['c'])

      expect(GroupRest.buildFromGroup(group, new Set(['a', 'c']))).toEqual(
        new GroupRest(['b'], 0, ['a']),
      )
    })
  })

  describe('canBeTrashed', () => {
    it('returns false when there is no keeper', () => {
      expect(new GroupRest(['a'], 0, []).canBeTrashed()).toBe(false)
    })

    it('returns false when every photo is picked', () => {
      expect(new GroupRest([], 0, ['a']).canBeTrashed()).toBe(false)
    })

    it('returns true when there is a keeper and an unpicked photo', () => {
      expect(new GroupRest(['b'], 0, ['a']).canBeTrashed()).toBe(true)
    })
  })
})

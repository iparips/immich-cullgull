import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aGroup } from '../../testUtils/a-group'
import { GroupRest } from '../group-rest'

describe('GroupRest', () => {
  describe('buildFromGroup', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })

    it('takes every unpicked photo, counts the culled ones and keeps the picks', () => {
      const { album } = aCullState({ pickedIds: ['a'], culledIds: ['c'] })

      expect(GroupRest.buildFromGroup(group, album)).toEqual(new GroupRest(['b', 'c'], 1, ['a']))
    })

    it('has an ungrouped photo in none of them', () => {
      const { album } = aCullState({ pickedIds: ['a'], culledIds: ['c'] })

      expect(GroupRest.buildFromGroup(group.remove(['c']), album)).toEqual(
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

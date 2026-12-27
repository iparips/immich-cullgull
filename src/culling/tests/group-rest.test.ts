import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aGroup } from '../../testUtils/a-group'
import { GroupRest } from '../group-rest'

describe('GroupRest', () => {
  describe('build', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })

    it('takes every unpicked photo, counts the culled ones and keeps the picks', () => {
      const { album } = aCullState({ pickedIds: ['a'], culledIds: ['c'] })

      expect(GroupRest.build(group.photoIds, album)).toEqual(new GroupRest(['b', 'c'], 1, ['a']))
    })

    it('leaves a photo marked to archive out, without counting it as a pick', () => {
      const { album } = aCullState({ toArchiveIds: ['a'] })

      expect(GroupRest.build(group.photoIds, album)).toEqual(new GroupRest(['b', 'c'], 0, []))
    })

    it('has an ungrouped photo in none of them', () => {
      const { album } = aCullState({ pickedIds: ['a'], culledIds: ['c'] })

      expect(GroupRest.build(group.remove(['c']).photoIds, album)).toEqual(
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

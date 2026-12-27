import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aPhoto } from '../../testUtils/a-photo'
import { GroupRest } from '../group-rest'

describe('GroupRest', () => {
  describe('build', () => {
    const photos = ['picked', 'culled', 'marked', 'plain'].map((id) => aPhoto({ id }))
    const { album } = aCullState({
      photos,
      pickedIds: ['picked'],
      culledIds: ['culled'],
      toArchiveIds: ['marked'],
    })

    it('puts each photo in the list of its mark, the unmarked and the culled in the rest', () => {
      const photoIds = photos.map(({ id }) => id)

      expect(GroupRest.build(photoIds, album)).toEqual(
        new GroupRest(['culled', 'plain'], ['culled'], ['picked'], ['marked']),
      )
    })

    it('has an ungrouped photo in none of them', () => {
      expect(GroupRest.build(['plain'], album)).toEqual(new GroupRest(['plain'], [], [], []))
    })
  })

  describe('canBeTrashed', () => {
    it('returns false when there is no keeper', () => {
      expect(new GroupRest(['a'], [], [], []).canBeTrashed()).toBe(false)
    })

    it('returns false when every photo is picked', () => {
      expect(new GroupRest([], [], ['a'], []).canBeTrashed()).toBe(false)
    })

    it('returns true when there is a keeper and an unpicked photo', () => {
      expect(new GroupRest(['b'], [], ['a'], []).canBeTrashed()).toBe(true)
    })
  })

  describe('buildTrashRequest', () => {
    it('trashes the unmarked and the culled, names the pick, and archives nothing', () => {
      const rest = new GroupRest(['culled', 'plain'], ['culled'], ['picked'], ['marked'])

      expect(rest.buildTrashRequest()).toEqual({
        trashIds: ['culled', 'plain'],
        archiveIds: [],
        keeperIds: ['picked'],
      })
    })
  })
})

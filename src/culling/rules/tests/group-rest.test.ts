import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { GroupRest } from '../group-rest'

describe('GroupRest', () => {
  describe('build', () => {
    const photos = ['picked', 'culled', 'plain'].map((id) => aPhoto({ id }))
    const { album } = aCullState({
      photos,
      pickedIds: ['picked'],
      culledIds: ['culled'],
    })

    it('puts each photo in the list of its mark, the unmarked and the culled in the rest', () => {
      const photoIds = photos.map(({ id }) => id)

      expect(GroupRest.build(photoIds, album)).toEqual(
        new GroupRest(['culled', 'plain'], ['culled'], ['picked']),
      )
    })

    it('has an ungrouped photo in none of them', () => {
      expect(GroupRest.build(['plain'], album)).toEqual(new GroupRest(['plain'], [], []))
    })
  })

  describe('buildTrashRequest', () => {
    it('trashes the unmarked and the culled, and names the pick', () => {
      const rest = new GroupRest(['culled', 'plain'], ['culled'], ['picked'])

      expect(rest.buildTrashRequest()).toEqual({
        trashIds: ['culled', 'plain'],
        keeperIds: ['picked'],
        trashesUnpicked: true,
      })
    })
  })
})

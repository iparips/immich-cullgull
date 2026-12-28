import { describe, expect, it } from 'vitest'
import { PhotoMarks } from '../../../../culling'
import { PhotoMove } from '../photo-move'

describe('PhotoMove', () => {
  describe('build', () => {
    const marks = PhotoMarks.build({
      pickedIds: ['picked'],
      culledIds: ['culled', 'trashed'],
    })

    it('returns null when nothing moved', () => {
      const outcome = { trashedIds: [], archivedIds: [], keptIds: ['culled'], failure: null }

      expect(PhotoMove.build(outcome, marks)).toBeNull()
    })

    it('lists the culls of the archived photos, and not of the trashed', () => {
      const outcome = {
        trashedIds: ['trashed'],
        archivedIds: ['picked', 'culled'],
        keptIds: [],
        failure: null,
      }

      expect(PhotoMove.build(outcome, marks)).toEqual(
        new PhotoMove(['trashed'], ['picked', 'culled'], ['culled']),
      )
    })
  })
})

import { describe, expect, it } from 'vitest'
import { PhotoMarks } from '../../../../culling'
import { LastMove } from '../last-move'

describe('LastMove', () => {
  describe('build', () => {
    const marks = PhotoMarks.build({
      pickedIds: ['picked'],
      culledIds: ['culled', 'trashed'],
      toArchiveIds: ['marked'],
    })

    it('returns null when nothing moved', () => {
      const outcome = { trashedIds: [], archivedIds: [], keptIds: ['culled'], failure: null }

      expect(LastMove.build(outcome, marks)).toBeNull()
    })

    it('lists the marks of the archived photos, and not of the trashed', () => {
      const outcome = {
        trashedIds: ['trashed'],
        archivedIds: ['picked', 'culled', 'marked'],
        keptIds: [],
        failure: null,
      }

      expect(LastMove.build(outcome, marks)).toEqual(
        new LastMove(['trashed'], ['picked', 'culled', 'marked'], ['culled'], ['marked']),
      )
    })
  })
})

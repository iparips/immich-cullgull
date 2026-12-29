import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { PhotoMove } from '../photo-move'
import { MoveReport } from '../move-report'

const nothingMoved = { trashedIds: [], archivedIds: [], keptIds: [], failure: null }

describe('MoveReport', () => {
  describe('describe', () => {
    it('names both counts when photos were archived and trashed', () => {
      const outcome = { ...nothingMoved, archivedIds: ['a'], trashedIds: ['b', 'c'] }

      expect(MoveReport.describe(outcome, [])).toBe(
        "1 photo archived. 2 photos moved to Immich's trash.",
      )
    })

    it('says nothing was moved, names the first ten photos kept and counts the rest', () => {
      const photos = Array.from({ length: 12 }, (_, i) =>
        aPhoto({ id: `${i}`, fileName: `${i}.jpg` }),
      )
      const outcome = { ...nothingMoved, keptIds: photos.map(({ id }) => id) }

      expect(MoveReport.describe(outcome, photos)).toBe(
        'Nothing was moved. 12 photos still in the album: 0.jpg, 1.jpg, 2.jpg, 3.jpg, 4.jpg, 5.jpg, 6.jpg, 7.jpg, 8.jpg, 9.jpg and 2 more.',
      )
    })

    it('still gives the failure when no photo was kept', () => {
      const failure = 'The culls could not be removed. Immich said no'
      const outcome = { ...nothingMoved, archivedIds: ['a'], failure }

      expect(MoveReport.describe(outcome, [])).toBe(`1 photo archived. ${failure}`)
    })
  })

  describe('describeUndo', () => {
    it.each([
      ['only trashed', [], "2 photos restored from Immich's trash."],
      [
        'trashed and archived',
        ['c'],
        "2 photos restored from Immich's trash. 1 photo taken out of the archive.",
      ],
    ])('counts what came back when photos were %s', (_, archivedIds, expected) => {
      const move = new PhotoMove(['a', 'b'], archivedIds, [])

      expect(MoveReport.describeUndo(move)).toBe(expected)
    })
  })
})

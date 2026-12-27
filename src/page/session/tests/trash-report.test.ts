import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { TrashReport } from '../trash-report'

describe('TrashReport', () => {
  it('names the first ten photos kept and counts the rest', () => {
    const photos = Array.from({ length: 12 }, (_, i) =>
      aPhoto({ id: `${i}`, fileName: `${i}.jpg` }),
    )
    const outcome = { movedIds: [], keptIds: photos.map(({ id }) => id), failure: null }

    expect(TrashReport.describe(outcome, photos)).toBe(
      "0 photos moved to Immich's trash. 12 photos still in the album: 0.jpg, 1.jpg, 2.jpg, 3.jpg, 4.jpg, 5.jpg, 6.jpg, 7.jpg, 8.jpg, 9.jpg and 2 more.",
    )
  })
})

import { describe, expect, it } from 'vitest'
import type { AlbumAddOutcome } from '../../../../wire/models/album-adds/album-add-outcome'
import { AlbumAddReport } from '../album-add-report'

const describeAdd = (fields: Partial<AlbumAddOutcome>) =>
  AlbumAddReport.describe('Beach', {
    albumId: 'album-2',
    inAlbumIds: [],
    addedCount: 1,
    alreadyInCount: 0,
    refusals: [],
    rememberFailure: null,
    ...fields,
  })

describe('AlbumAddReport', () => {
  describe('describe', () => {
    it('gives the count and the album when every photo was added', () => {
      expect(describeAdd({ addedCount: 1 })).toBe('1 photo added to "Beach".')
    })

    it('gives both counts when some were in the album already', () => {
      expect(describeAdd({ addedCount: 3, alreadyInCount: 2 })).toBe(
        '3 photos added to "Beach". 2 photos already in it.',
      )
    })

    it('says that nothing was added when every photo was in the album already', () => {
      expect(describeAdd({ addedCount: 0, alreadyInCount: 5 })).toBe(
        'Nothing was added to "Beach". 5 photos already in it.',
      )
    })

    it.each([
      ['no_permission', 1, 'Immich refused 1 photo, which is gone or not yours to share.'],
      ['no_permission', 2, 'Immich refused 2 photos, which are gone or not yours to share.'],
      [null, 1, 'Immich refused 1 photo without saying why.'],
      ['validation', 1, 'Immich refused 1 photo: validation.'],
    ])('explains a refusal with the reason %s for %i', (reason, count, expected) => {
      expect(describeAdd({ refusals: [{ reason, count }] })).toBe(
        `1 photo added to "Beach". ${expected}`,
      )
    })

    it('says last that the album was not remembered', () => {
      const refusals = [{ reason: null, count: 1 }]

      expect(describeAdd({ refusals, rememberFailure: 'disk full' })).toBe(
        '1 photo added to "Beach". Immich refused 1 photo without saying why. The page could not remember this album for next time.',
      )
    })
  })
})

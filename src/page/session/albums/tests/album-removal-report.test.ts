import { describe, expect, it } from 'vitest'
import type { AlbumChangeOutcome } from '../../../../wire/models/album-adds/album-change-outcome'
import { AlbumRemovalReport } from '../album-removal-report'

const anOutcome = (fields: Partial<AlbumChangeOutcome>): AlbumChangeOutcome => ({
  albumId: 'album-2',
  changedIds: [],
  unchangedIds: [],
  refusals: [],
  failure: null,
  ...fields,
})

describe('AlbumRemovalReport', () => {
  describe('describeRemoval', () => {
    it.each<[string, Partial<AlbumChangeOutcome>, string]>([
      ['every photo came out', { changedIds: ['a', 'b', 'c'] }, '3 photos taken out of "Beach".'],
      [
        'some had left already',
        { changedIds: ['a', 'b'], unchangedIds: ['c'] },
        '2 photos taken out of "Beach". 1 photo had already left it.',
      ],
      [
        'Immich refused some',
        { changedIds: ['a'], refusals: [{ reason: 'no_permission', count: 2 }] },
        '1 photo taken out of "Beach". Immich refused 2 photos, which are not yours to take out.',
      ],
      [
        'none came out',
        { unchangedIds: ['a'] },
        'Nothing was taken out of "Beach". 1 photo had already left it.',
      ],
      [
        'Immich refused the whole removal',
        { failure: 'The API key lacks albumAsset.delete.' },
        'Immich refused to take 3 photos out of "Beach". The API key lacks albumAsset.delete.',
      ],
    ])('says so when %s', (_, fields, expected) => {
      expect(AlbumRemovalReport.describeRemoval('Beach', anOutcome(fields), 3)).toBe(expected)
    })
  })
})

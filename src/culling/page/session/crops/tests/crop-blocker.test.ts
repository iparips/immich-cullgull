import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { CropBlocker } from '../crop-blocker'

describe('CropBlocker', () => {
  describe('findReason', () => {
    it.each([
      ['Saving', { isMoving: true }],
      ['Saving marks', { hasUnsavedMarks: true }],
      ['Changing an album', { changingAlbums: new Map([['album-2', 'adding' as const]]) }],
      [null, {}],
    ])('gives %j for %j', (reason, fields) => {
      expect(CropBlocker.findReason(aCullSession(fields))).toBe(reason)
    })
  })
})

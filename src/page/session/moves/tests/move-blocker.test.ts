import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import type { CullSession } from '../../cull-session'
import { MoveBlocker } from '../move-blocker'

describe('MoveBlocker', () => {
  describe('findReason', () => {
    const blockedEveryWay = {
      isMoving: true,
      isTrashOn: false,
      hasUnsavedMarks: true,
      otherAlbumNames: null,
    }

    describe('when photos are to be deleted', () => {
      const planned = { trashCount: 1, archiveCount: 1, ownReason: null }

      it.each<[string, Partial<CullSession>]>([
        ['Moving photos', blockedEveryWay],
        ["Immich's trash is off", { ...blockedEveryWay, isMoving: false }],
        ['Saving marks', { hasUnsavedMarks: true, otherAlbumNames: null }],
        ['Checking other albums', { otherAlbumNames: null }],
      ])('gives "%s" before the reasons after it', (reason, fields) => {
        expect(MoveBlocker.findReason(aCullSession(fields), planned)).toBe(reason)
      })

      it('returns null when nothing is in the way', () => {
        expect(MoveBlocker.findReason(aCullSession(), planned)).toBeNull()
      })
    })

    describe('when photos are only to be archived', () => {
      const planned = { trashCount: 0, archiveCount: 1, ownReason: null }
      const noDelete = { isTrashOn: false, otherAlbumNames: null }

      it('returns null with the trash off and other albums still unread', () => {
        expect(MoveBlocker.findReason(aCullSession(noDelete), planned)).toBeNull()
      })

      it('gives "Saving marks" when a mark is unsaved', () => {
        const session = aCullSession({ ...noDelete, hasUnsavedMarks: true })

        expect(MoveBlocker.findReason(session, planned)).toBe('Saving marks')
      })
    })

    it.each([
      ['Pick a photo first', 'Pick a photo first'],
      [null, 'Nothing to delete or archive'],
    ])('when nothing is to move and its own reason is %j gives "%s"', (ownReason, expected) => {
      const planned = { trashCount: 0, archiveCount: 0, ownReason }

      expect(MoveBlocker.findReason(aCullSession(), planned)).toBe(expected)
    })
  })
})

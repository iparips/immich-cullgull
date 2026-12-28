import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { AlbumChangeBlocker } from '../album-change-blocker'

describe('AlbumChangeBlocker', () => {
  describe('isBlocked', () => {
    describe('when another album has a change under way', () => {
      const session = aCullSession({ changingAlbums: new Map([['beach', 'adding']]) })

      it('blocks a second change to that album', () => {
        expect(AlbumChangeBlocker.isBlocked(session, 'beach', false)).toBe(true)
      })

      it('does not block a change to another', () => {
        expect(AlbumChangeBlocker.isBlocked(session, 'prints', false)).toBe(false)
      })
    })

    it.each([
      ['photos move', { isMoving: true }],
      ['marks are being saved', { hasUnsavedMarks: true }],
    ])('blocks the open album, and no other, while %s', (_, fields) => {
      const session = aCullSession(fields)

      expect(AlbumChangeBlocker.isBlocked(session, 'album-1', true)).toBe(true)
      expect(AlbumChangeBlocker.isBlocked(session, 'beach', false)).toBe(false)
    })
  })
})

import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { AlbumRemoval } from '../../albums/album-removal'
import { CropStep } from '../../crops/crop-step'
import { CullStep } from '../../moves/cull-step'
import { PhotoMove } from '../../moves/photo-move'
import { UndoBlocker } from '../undo-blocker'

const FRAME = { centreX: 5, centreY: 5, width: 3, height: 2, tilt: 0 }

describe('UndoBlocker', () => {
  describe('isBlocked', () => {
    const cull = new CullStep([{ photoId: 'a', markBefore: 'none' }])
    const move = new PhotoMove(['a'], [], [])
    const beach = { id: 'album-2', name: 'Beach' }
    const removal = new AlbumRemoval(beach, ['a'], false)
    const openRemoval = new AlbumRemoval({ id: 'album-1', name: 'Holiday' }, ['a'], true)

    it.each([
      ['a cull', cull],
      ['a move', move],
      ['a removal', removal],
    ])('blocks %s while photos move', (_, step) => {
      expect(UndoBlocker.isBlocked(aCullSession({ isMoving: true }), step)).toBe(true)
    })

    it.each([
      ['blocks a move', move, true],
      ['blocks a removal from the open album', openRemoval, true],
      ['does not block a cull', cull, false],
      ['does not block a removal from another album', removal, false],
    ])('%s while marks are being saved', (_, step, expected) => {
      expect(UndoBlocker.isBlocked(aCullSession({ hasUnsavedMarks: true }), step)).toBe(expected)
    })

    it.each([
      { isMoving: true },
      { hasUnsavedMarks: true },
      { changingAlbums: new Map([[beach.id, 'adding' as const]]) },
    ])('blocks a crop for %j', (fields) => {
      const crop = new CropStep('a', { kind: 'edit', edits: [] }, FRAME)

      expect(UndoBlocker.isBlocked(aCullSession(fields), crop)).toBe(true)
    })

    it('blocks a removal while its album has a change under way', () => {
      const session = aCullSession({ changingAlbums: new Map([[beach.id, 'removing']]) })

      expect(UndoBlocker.isBlocked(session, removal)).toBe(true)
    })
  })
})

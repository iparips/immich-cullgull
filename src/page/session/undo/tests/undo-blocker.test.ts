import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { CullStep } from '../../moves/cull-step'
import { PhotoMove } from '../../moves/photo-move'
import { UndoBlocker } from '../undo-blocker'

describe('UndoBlocker', () => {
  describe('isBlocked', () => {
    const cull = new CullStep([{ photoId: 'a', markBefore: 'none' }])
    const move = new PhotoMove(['a'], [], [], [])

    it.each([
      ['a cull', cull],
      ['a move', move],
    ])('blocks %s while photos move', (_, step) => {
      expect(UndoBlocker.isBlocked(aCullSession({ isMoving: true }), step)).toBe(true)
    })

    it.each([
      ['blocks a move', move, true],
      ['does not block a cull', cull, false],
    ])('%s while marks are being saved', (_, step, expected) => {
      expect(UndoBlocker.isBlocked(aCullSession({ hasUnsavedMarks: true }), step)).toBe(expected)
    })
  })
})

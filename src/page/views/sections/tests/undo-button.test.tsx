import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import type { CullSession } from '../../../session/cull-session'
import { AlbumRemoval } from '../../../session/albums/album-removal'
import { CullStep } from '../../../session/moves/cull-step'
import { PhotoMove } from '../../../session/moves/photo-move'
import { UndoHistory, type UndoStep } from '../../../session/undo/undo-history'
import { UndoButton } from '../undo-button'

describe('UndoButton', () => {
  const trashed = new PhotoMove(['x', 'y'], [], [], [])
  const archived = new PhotoMove([], ['x'], [], [])
  const removed = new AlbumRemoval({ id: 'album-2', name: 'Beach' }, ['a'], false)
  const culled = new CullStep([{ photoId: 'a', markBefore: 'none' }])
  const renderButton = (steps: UndoStep[], fields: Partial<CullSession> = {}) => {
    const state = aCullState({ culledIds: ['a'] })
    const session = aCullSession({ state, history: new UndoHistory(steps), ...fields })
    render(<UndoButton session={session} />)
    return { session, button: screen.getByRole<HTMLButtonElement>('button') }
  }

  afterEach(cleanup)

  it('undoes the latest step', () => {
    const { session, button } = renderButton([archived, trashed])

    fireEvent.click(button)

    expect(session.undo).toHaveBeenCalledOnce()
  })

  it.each([
    ['Undo delete of 2 (Z)', [archived, trashed]],
    ['Undo archive of 1 (Z)', [trashed, archived]],
    ['Undo cull of 1 (Z)', [trashed, culled]],
    ['Undo removal of 1 (Z)', [trashed, removed]],
  ])('reads "%s" for the latest step', (label, steps) => {
    expect(renderButton(steps).button.textContent).toBe(label)
  })

  it('is disabled when there is nothing to undo', () => {
    const { button } = renderButton([])

    expect(button.textContent).toBe('Undo (Z)')
    expect(button.disabled).toBe(true)
  })

  it.each([
    ['a move while photos move', trashed, { isMoving: true }, true],
    ['a move while marks are saved', trashed, { hasUnsavedMarks: true }, true],
    ['no cull while marks are saved', culled, { hasUnsavedMarks: true }, false],
  ])('blocks %s', (_, step, fields, isDisabled) => {
    expect(renderButton([step], fields).button.disabled).toBe(isDisabled)
  })
})

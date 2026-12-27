import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { PhotoMove } from '../../../session/moves/photo-move'
import { UndoButton } from '../undo-button'

describe('UndoButton', () => {
  const trashed = new PhotoMove(['a', 'b'], [], [], [])
  const getButton = () => screen.queryByRole<HTMLButtonElement>('button')

  afterEach(cleanup)

  it('undoes the latest move, which it names', () => {
    const session = aCullSession({ moves: [new PhotoMove([], ['c'], [], []), trashed] })
    render(<UndoButton session={session} />)

    fireEvent.click(screen.getByText('Undo delete (2)'))

    expect(session.undo).toHaveBeenCalledOnce()
  })

  it.each([
    ['Undo archive (1)', new PhotoMove([], ['a'], [], [])],
    ['Undo archive and delete (3)', new PhotoMove(['a', 'b'], ['c'], [], [])],
  ])('reads "%s" for what the press moved', (label, move) => {
    render(<UndoButton session={aCullSession({ moves: [move] })} />)

    expect(getButton()?.textContent).toBe(label)
  })

  it('is disabled when there is nothing to undo', () => {
    render(<UndoButton session={aCullSession()} />)

    expect(getButton()?.textContent).toBe('Undo delete or archive')
    expect(getButton()?.disabled).toBe(true)
  })

  it.each([{ isMoving: true }, { hasUnsavedMarks: true }])('is disabled during %j', (fields) => {
    render(<UndoButton session={aCullSession({ moves: [trashed], ...fields })} />)

    expect(getButton()?.disabled).toBe(true)
  })
})

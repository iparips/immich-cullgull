import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession } from '../../../testUtils/a-cull-session'
import { UndoButton } from '../undo-button'

describe('UndoButton', () => {
  const trashedIds = ['a', 'b']
  const getButton = () => screen.queryByRole<HTMLButtonElement>('button')

  afterEach(cleanup)

  it('undoes the last delete', () => {
    const session = aCullSession({ trashedIds })
    render(<UndoButton session={session} />)

    fireEvent.click(screen.getByText('Undo delete (2)'))

    expect(session.undo).toHaveBeenCalledOnce()
  })

  it('is missing when there is nothing to undo', () => {
    render(<UndoButton session={aCullSession()} />)

    expect(getButton()).toBeNull()
  })

  it.each([{ isMoving: true }, { hasUnsavedMarks: true }])('is disabled during %j', (fields) => {
    render(<UndoButton session={aCullSession({ trashedIds, ...fields })} />)

    expect(getButton()?.disabled).toBe(true)
  })
})

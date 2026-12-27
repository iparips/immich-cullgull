import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession } from '../../../testUtils/a-cull-session'
import { UndoTrashButton } from '../undo-trash-button'

describe('UndoTrashButton', () => {
  const trashedIds = ['a', 'b']
  const getButton = () => screen.queryByRole<HTMLButtonElement>('button')

  afterEach(cleanup)

  it('undoes the last delete', () => {
    const session = aCullSession({ trashedIds })
    render(<UndoTrashButton session={session} />)

    fireEvent.click(screen.getByText('Undo delete (2)'))

    expect(session.undoTrash).toHaveBeenCalledOnce()
  })

  it('is missing when there is nothing to undo', () => {
    render(<UndoTrashButton session={aCullSession()} />)

    expect(getButton()).toBeNull()
  })

  it.each([{ isTrashing: true }, { hasUnsavedMarks: true }])('is disabled during %j', (fields) => {
    render(<UndoTrashButton session={aCullSession({ trashedIds, ...fields })} />)

    expect(getButton()?.disabled).toBe(true)
  })
})

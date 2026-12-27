import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { TrashCulledButton } from '../trash-culled-button'

describe('TrashCulledButton', () => {
  const state = aCullState({ culledIds: ['a', 'b'] })
  const getButton = () => screen.queryByRole<HTMLButtonElement>('button')

  afterEach(cleanup)

  it('trashes the culled photos with nothing picked', () => {
    const session = aCullSession({ state })
    render(<TrashCulledButton session={session} />)

    fireEvent.click(screen.getByText('Delete the 2 culled'))

    expect(session.trashCulled).toHaveBeenCalledOnce()
  })

  it('is missing when no photo is culled', () => {
    render(<TrashCulledButton session={aCullSession()} />)

    expect(getButton()).toBeNull()
  })

  it('is disabled and says why while a cull is being saved', () => {
    render(<TrashCulledButton session={aCullSession({ state, hasUnsavedMarks: true })} />)

    expect(getButton()?.disabled).toBe(true)
    expect(screen.getByText('Saving picks and culls')).toBeTruthy()
  })
})

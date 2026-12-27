import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { TrashUnpickedButton } from '../trash-unpicked-button'

describe('TrashUnpickedButton', () => {
  afterEach(cleanup)

  it('trashes every photo that is not picked', () => {
    const session = aCullSession({ state: aCullState({ pickedIds: ['b'] }) })
    render(<TrashUnpickedButton session={session} />)

    fireEvent.click(screen.getByText('Delete the 2 unpicked'))

    expect(session.trashSelection).toHaveBeenCalledWith(['a', 'c'])
  })

  it('is disabled and says why when nothing is picked', () => {
    render(<TrashUnpickedButton session={aCullSession()} />)

    const button = screen.getByTitle<HTMLButtonElement>('Pick a photo to keep first')
    expect(button.disabled).toBe(true)
  })
})

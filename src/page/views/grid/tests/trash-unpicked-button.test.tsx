import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import { TrashUnpickedButton } from '../trash-unpicked-button'

describe('TrashUnpickedButton', () => {
  afterEach(cleanup)

  it('trashes the rest of the album, leaving the picks', () => {
    const session = aCullSession({ state: aCullState({ pickedIds: ['b'] }) })
    render(<TrashUnpickedButton session={session} year={null} />)

    fireEvent.click(screen.getByText('Delete the 2 unpicked'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b', 'c'])
  })

  it('trashes the unpicked of the year shown alone', () => {
    const photos = ['2019', '2020', '2020b'].map((id) =>
      aPhoto({ id, takenAt: `${id.slice(0, 4)}-06-01T10:00:00.000Z` }),
    )
    const session = aCullSession({ state: aCullState({ photos, pickedIds: ['2020'] }) })
    render(<TrashUnpickedButton session={session} year={2020} />)

    fireEvent.click(screen.getByText('Delete the 1 unpicked of 2020'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['2020', '2020b'])
  })

  it('is disabled and says why when nothing is picked', () => {
    render(<TrashUnpickedButton session={aCullSession()} year={null} />)

    const button = screen.getByTitle<HTMLButtonElement>('Pick a photo to keep first')
    expect(button.disabled).toBe(true)
  })
})

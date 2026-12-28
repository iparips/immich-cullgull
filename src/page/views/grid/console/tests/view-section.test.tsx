import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type CullState, PhotoFilter } from '../../../../../culling'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../testUtils/a-photo'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import { GridArrangement } from '../../../../hooks/grid/grid-arrangement'
import { AlbumGrid } from '../../album-grid'

describe('ViewSection', () => {
  afterEach(cleanup)

  it('shows the current filter pressed, and passes on the one clicked', () => {
    const props = {
      ...albumGridProps(),
      arrangement: new GridArrangement(new PhotoFilter('unpicked', 2024)),
    }
    render(<AlbumGrid {...props} session={aCullSession()} />)

    fireEvent.click(screen.getByText('Culled'))

    const buttons = [...screen.getByLabelText('Photos to show').children]
    expect(buttons.map((button) => button.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ])
    expect(props.onArrange.mock.calls).toEqual([
      [new GridArrangement(new PhotoFilter('culled', 2024))],
    ])
  })

  it('shows "Group by month" pressed while on, and passes on the change', () => {
    const props = { ...albumGridProps(), arrangement: new GridArrangement(new PhotoFilter(), true) }
    render(<AlbumGrid {...props} session={aCullSession()} />)
    const button = screen.getByText('Group by month')

    fireEvent.click(button)

    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(props.onArrange.mock.calls).toEqual([[new GridArrangement(new PhotoFilter(), false)]])
  })

  it('groups by the seconds typed, from "Auto group (A)"', () => {
    const photos = ['00', '20'].map((second) =>
      aPhoto({ id: second, takenAt: `2026-05-01T10:00:${second}.000Z` }),
    )
    const session = aCullSession({ state: aCullState({ photos }) })
    render(<AlbumGrid {...albumGridProps()} session={session} />)

    const field = screen.getByLabelText('Auto group tolerance (sec)')
    fireEvent.change(field, { target: { value: '30' } })
    fireEvent.click(screen.getByText('Auto group (A)'))

    const { groups } = vi.mocked(session.update).mock.lastCall?.[0](session.state) as CullState
    expect(groups.map(({ photoIds }) => photoIds)).toEqual([['00', '20']])
  })
})

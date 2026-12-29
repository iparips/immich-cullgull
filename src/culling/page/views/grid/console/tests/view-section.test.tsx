import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type CullState, PhotoFilter } from '../../../../../rules'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../../shared/testUtils/a-photo'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import { GridArrangement } from '../../../../hooks/grid/grid-arrangement'
import { AlbumGrid } from '../../album-grid'

describe('ViewSection', () => {
  afterEach(cleanup)

  it('parts the filters, the order, the grouping and the size, in that order', () => {
    render(<AlbumGrid {...albumGridProps()} session={aCullSession()} />)

    const blocks = [...document.querySelectorAll('.view-block')]
    expect(blocks.map((block) => block.getAttribute('aria-label'))).toEqual([
      'Filter',
      'Sort',
      'Group',
      'Size',
    ])
  })

  it('passes on the filter chosen, with the grouping as it was', () => {
    const arrangement = new GridArrangement(new PhotoFilter('unpicked', 2024), true)
    const props = { ...albumGridProps(), arrangement }
    render(<AlbumGrid {...props} session={aCullSession()} />)

    fireEvent.change(screen.getByLabelText('Photos to show'), { target: { value: 'culled' } })

    expect(props.onArrange.mock.calls).toEqual([
      [new GridArrangement(new PhotoFilter('culled', 2024), true)],
    ])
  })

  it('shows the current order, and sorts the photos in the one chosen', () => {
    const session = aCullSession({ state: aCullState().sortPhotos('newest') })
    render(<AlbumGrid {...albumGridProps()} session={session} />)

    const select = screen.getByLabelText<HTMLSelectElement>('Sort photos')
    expect(select.selectedOptions[0].text).toBe('Newest first')

    fireEvent.change(select, { target: { value: 'oldest' } })

    const { album } = vi.mocked(session.update).mock.lastCall?.[0](session.state) as CullState
    expect(album.order).toBe('oldest')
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

  it('groups the photos of the year chosen alone', () => {
    const photos = [2024, 2024, 2025, 2025].map((year, index) =>
      aPhoto({ id: `${year}-${index}`, takenAt: `${year}-05-01T10:00:00.000Z` }),
    )
    const session = aCullSession({ state: aCullState({ photos }) })
    const arrangement = new GridArrangement(new PhotoFilter('all', 2025))
    render(<AlbumGrid {...albumGridProps()} {...{ session, arrangement }} />)

    fireEvent.click(screen.getByText('Auto group (A)'))

    const { groups } = vi.mocked(session.update).mock.lastCall?.[0](session.state) as CullState
    expect(groups.map(({ photoIds }) => photoIds)).toEqual([['2025-2', '2025-3']])
  })
})

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import { ListControls } from '../list-controls'

describe('ListControls', () => {
  const photos = [2019, 2021, 2021].map((year, index) =>
    aPhoto({ id: `${index}`, takenAt: `${year}-06-01T10:00:00.000Z` }),
  )
  const onYearChange = vi.fn()
  const renderControls = (year: number | null) => {
    const session = aCullSession({ state: aCullState({ photos }) })
    render(<ListControls {...{ session, year, onYearChange }} />)
    return session
  }
  const getYears = () =>
    [...screen.getByLabelText<HTMLSelectElement>('Year').options].map(({ text }) => text)

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('offers each year with its count, and passes on the one chosen', () => {
    renderControls(null)

    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2019' } })

    expect(getYears()).toEqual(['All years', '2021 (2)', '2019 (1)'])
    expect(onYearChange.mock.calls).toEqual([[2019]])
  })

  it('passes on null for every year', () => {
    renderControls(2019)

    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '' } })

    expect(onYearChange.mock.calls).toEqual([[null]])
  })

  it('still offers the year shown once it has no photos left', () => {
    renderControls(2015)

    expect(getYears()).toContain('2015 (0)')
  })

  it('sorts the photos', () => {
    const session = renderControls(null)

    fireEvent.change(screen.getByLabelText('Sort photos'), { target: { value: 'newest' } })

    const changeFn = vi.mocked(session.update).mock.lastCall?.[0]
    expect(changeFn?.(session.state).album.order).toBe('newest')
  })
})

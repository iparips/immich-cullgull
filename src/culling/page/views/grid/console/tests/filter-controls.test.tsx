import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PhotoFilter } from '../../../../../rules'
import { aCullState } from '../../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../../shared/testUtils/a-photo'
import { FilterControls } from '../filter-controls'

describe('FilterControls', () => {
  const photos = [2019, 2021, 2021].map((year, index) =>
    aPhoto({ id: `${index}`, takenAt: `${year}-06-01T10:00:00.000Z` }),
  )
  const onFilter = vi.fn()
  const renderControls = (filter: PhotoFilter) =>
    render(<FilterControls album={aCullState({ photos }).album} {...{ filter, onFilter }} />)
  const choose = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  const getOptions = (label: string) =>
    [...screen.getByLabelText<HTMLSelectElement>(label).options].map(({ text }) => text)

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('offers each year with its count, and passes on the one chosen', () => {
    renderControls(new PhotoFilter('picked'))

    choose('Year', '2019')

    expect(getOptions('Year')).toEqual(['All years', '2021 (2)', '2019 (1)'])
    expect(onFilter.mock.calls).toEqual([[new PhotoFilter('picked', 2019)]])
  })

  it('passes on null for every year', () => {
    renderControls(new PhotoFilter('picked', 2019))

    choose('Year', '')

    expect(onFilter.mock.calls).toEqual([[new PhotoFilter('picked')]])
  })

  it('still offers the year shown once it has no photos left', () => {
    renderControls(new PhotoFilter('all', 2015))

    expect(getOptions('Year')).toContain('2015 (0)')
  })

  it('offers each mark, and passes on the one chosen', () => {
    renderControls(new PhotoFilter('all', 2019))

    choose('Photos to show', 'culled')

    expect(getOptions('Photos to show')).toEqual([
      'All marks',
      'Unpicked',
      'Culled',
      'Picked',
      'Starred',
      'Starred or Picked',
    ])
    expect(onFilter.mock.calls).toEqual([[new PhotoFilter('culled', 2019)]])
  })

  it('shows the year, mark and orientation chosen', () => {
    renderControls(new PhotoFilter('starred', 2019, 'landscape'))

    const shown = screen
      .getAllByRole<HTMLSelectElement>('combobox')
      .map(({ selectedOptions }) => selectedOptions[0].text)

    expect(shown).toEqual(['2019 (1)', 'Starred', 'Landscape'])
  })

  it('offers each orientation', () => {
    renderControls(new PhotoFilter())

    expect(getOptions('Orientation')).toEqual(['All orientations', 'Landscape', 'Portrait'])
  })

  it.each([
    ['portrait', 'portrait'],
    ['', null],
  ] as const)('passes on the orientation chosen with "%s" as %s', (value, expected) => {
    renderControls(new PhotoFilter('picked', 2019, 'landscape'))

    choose('Orientation', value)

    expect(onFilter.mock.calls).toEqual([[new PhotoFilter('picked', 2019, expected)]])
  })
})

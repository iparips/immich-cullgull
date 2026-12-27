import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import { AlbumGrid } from '../../album-grid'

describe('PlanSelectedSection', () => {
  /** The grid of photos a, b and c, with b picked. */
  const renderWithSelected = (selectedIds: string[]) => {
    const session = aCullSession({ state: aCullState({ pickedIds: ['b'] }) })
    render(<AlbumGrid {...albumGridProps()} session={session} />)
    selectedIds.forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
    return session
  }

  const getButtons = () =>
    within(screen.getByLabelText('Plan')).getAllByRole<HTMLButtonElement>('button')

  afterEach(cleanup)

  it.each([
    ['Pick the 2 selected', [['a', 'picked']]],
    ['Unpick the 2 selected', [['b', 'picked']]],
    [
      'Cull the 2 selected (X)',
      [
        ['a', 'culled'],
        ['b', 'culled'],
      ],
    ],
  ])('changes only the selected photos that "%s" is for, and keeps both', (label, expected) => {
    const session = renderWithSelected(['a', 'b'])

    fireEvent.click(screen.getByText(label))

    expect(vi.mocked(session.toggleMark).mock.calls).toEqual(expected)
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(2)
  })

  it('disables the pick button when every selected photo is picked', () => {
    renderWithSelected(['b'])

    expect(getButtons().map(({ disabled }) => disabled)).toEqual([true, false, false])
  })

  it('leaves "(X)" out of the cull button with one photo selected', () => {
    renderWithSelected(['a'])

    expect(getButtons()[1].textContent).toBe('Cull the 1 selected')
  })

  it('has every button disabled, with no number, when none is selected', () => {
    renderWithSelected([])

    expect(getButtons().map(({ textContent, disabled }) => [textContent, disabled])).toEqual([
      ['Pick the selected', true],
      ['Cull the selected', true],
      ['Unpick the selected', true],
    ])
  })
})

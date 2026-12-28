import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import type { CullSession } from '../../../../session/cull-session'
import { AlbumGrid } from '../../album-grid'

describe('PlanSelectedSection', () => {
  /** The grid of photos a, b and c, with b picked. */
  const renderWithSelected = (selectedIds: string[], fields: Partial<CullSession> = {}) => {
    const session = aCullSession({ state: aCullState({ pickedIds: ['b'] }), ...fields })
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
  ])('changes only the selected photos that "%s" is for, and keeps both', (label, expected) => {
    const session = renderWithSelected(['a', 'b'])

    fireEvent.click(screen.getByText(label))

    expect(vi.mocked(session.toggleMark).mock.calls).toEqual(expected)
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(2)
  })

  it('culls the selected photos in one step, and clears the selection', () => {
    const session = renderWithSelected(['a', 'b'])

    fireEvent.click(screen.getByText('Cull the 2 selected (X)'))

    expect(vi.mocked(session.cull).mock.calls).toEqual([[['a', 'b']]])
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
  })

  it('culls nothing and keeps the selection while photos move', () => {
    const session = renderWithSelected(['a', 'b'], { isMoving: true })

    fireEvent.click(screen.getByText('Cull the 2 selected (X)'))

    expect(session.cull).not.toHaveBeenCalled()
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(2)
  })

  it('disables the pick button when every selected photo is picked', () => {
    renderWithSelected(['b'])

    expect(getButtons().map(({ disabled }) => disabled)).toEqual([false, true, true, false, false])
  })

  it('leaves "(X)" out of the cull button with one photo selected', () => {
    renderWithSelected(['a'])

    expect(getButtons()[3].textContent).toBe('Cull the 1 selected')
  })

  it('opens the focused photo alone, with every other button disabled, when none is selected', () => {
    renderWithSelected([])

    expect(getButtons().map(({ textContent, disabled }) => [textContent, disabled])).toEqual([
      ['Open (Enter)', false],
      ['Compare next group', true],
      ['Pick the selected', true],
      ['Cull the selected', true],
      ['Unpick the selected', true],
    ])
  })
})

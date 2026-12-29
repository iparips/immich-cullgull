import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../../testUtils/a-group'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import { AlbumGrid } from '../../album-grid'

describe('DeleteGroupButton', () => {
  const first = aGroup({ photoIds: ['a'] })
  const second = aGroup({ photoIds: ['b'] })

  /** Photo c is in no group. */
  const renderSelecting = (startSelectedIds: string[]) => {
    const session = aCullSession({ state: aCullState({ groups: [first, second] }) })
    render(<AlbumGrid {...albumGridProps()} {...{ session, startSelectedIds }} />)
    return session
  }
  const getButton = () => screen.getByText<HTMLButtonElement>(/^Delete .*keep photos$/)

  afterEach(cleanup)

  it.each([
    ['no photo is selected', []],
    ['the selected photo is in no group', ['c']],
  ])('is disabled when %s', (_, selectedIds) => {
    renderSelecting(selectedIds)

    expect(getButton().disabled).toBe(true)
  })

  it('deletes the group of the selected photo, trashes nothing, and keeps the selection', () => {
    const session = renderSelecting(['a'])
    expect(getButton().textContent).toBe('Delete group, keep photos')

    fireEvent.click(getButton())

    const changeFn = vi.mocked(session.update).mock.lastCall?.[0]
    expect(changeFn?.(session.state)).toEqual(aCullState({ groups: [second] }))
    expect(session.trashGroupUnpicked).not.toHaveBeenCalled()
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1)
  })

  it('says how many groups the selected photos are in when there are several', () => {
    renderSelecting(['a', 'b', 'c'])

    expect(getButton().textContent).toBe('Delete 2 groups, keep photos')
  })
})

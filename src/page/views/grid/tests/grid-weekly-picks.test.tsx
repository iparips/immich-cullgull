import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { GridPlace } from '../../../hooks/grid/drawing/grid-place'
import { AlbumGrid } from '../album-grid'

describe('AlbumGrid', () => {
  const ports = { onSummarise: vi.fn(), onLeave: vi.fn(), startSelectedIds: ['a', 'c'] }

  const renderGrid = () =>
    render(<AlbumGrid {...albumGridProps()} session={aCullSession()} {...ports} />)

  afterEach(cleanup)

  it('starts with the photos given selected', () => {
    renderGrid()

    const selected = [...document.querySelectorAll<HTMLElement>('.cell[aria-selected="true"]')]
    expect(selected.map(({ dataset }) => dataset.photoId)).toEqual(['a', 'c'])
  })

  it("sends the selected photos from the last button in the Commit section, after telling the grid's place", () => {
    renderGrid()

    const buttons = within(screen.getByLabelText('Commit')).getAllByRole('button')
    fireEvent.click(buttons[buttons.length - 1])

    const place = new GridPlace(['a', 'b', 'c'], 'a', { index: 0, offset: 0 })
    expect(ports.onLeave.mock.calls).toEqual([[place, ['a', 'c']]])
    expect(ports.onSummarise.mock.calls).toEqual([[['a', 'c']]])
    expect(ports.onLeave.mock.invocationCallOrder[0]).toBeLessThan(
      ports.onSummarise.mock.invocationCallOrder[0],
    )
  })
})

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { AlbumGrid } from '../album-grid'

describe('AlbumGrid, selecting with Shift and the arrows', () => {
  const pressShifted = (key: string) => fireEvent.keyDown(document.body, { key, shiftKey: true })
  const getSelectedIds = () =>
    [...document.querySelectorAll<HTMLElement>('[aria-selected="true"]')].map(
      ({ dataset }) => dataset.photoId,
    )

  const getFocusedId = () =>
    document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
  const renderGrid = () => render(<AlbumGrid {...albumGridProps()} session={aCullSession()} />)

  afterEach(cleanup)

  it('expands and reduces the selection by a photo, and moves the focus', () => {
    renderGrid()

    pressShifted('ArrowRight')
    pressShifted('ArrowRight')
    expect(getSelectedIds()).toEqual(['a', 'b', 'c'])
    pressShifted('ArrowLeft')
    expect(getSelectedIds()).toEqual(['a', 'b'])
    expect(getFocusedId()).toBe('b')
  })

  it('expands and reduces the selection by a row', () => {
    const removeLayout = stubGridLayout(2)
    renderGrid()

    pressShifted('ArrowDown')
    expect(getSelectedIds()).toEqual(['a', 'b', 'c'])
    pressShifted('ArrowUp')
    expect(getSelectedIds()).toEqual(['a'])
    removeLayout()
  })

  it('selects only the focused photo at the end of the grid', () => {
    renderGrid()

    pressShifted('ArrowLeft')

    expect(getSelectedIds()).toEqual(['a'])
  })
})

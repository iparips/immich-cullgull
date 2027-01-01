import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { PageApi } from '../../../../page-api'
import { AlbumGrid } from '../album-grid'

describe('AlbumCell, in the grid', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('has the class culled when its photo is culled', () => {
    const session = aCullSession({ state: aCullState({ culledIds: ['b'] }) })
    render(<AlbumGrid {...albumGridProps()} session={session} />)

    expect(screen.getAllByRole('listitem').map(({ className }) => className)).toEqual([
      'cell',
      'cell culled',
      'cell',
    ])
  })

  it('is redrawn only for the two photos the focus moves between', () => {
    // Each cell asks for its picture's address whenever it is drawn.
    const getImageUrl = vi.spyOn(PageApi, 'getImageUrl')
    render(<AlbumGrid {...albumGridProps()} session={aCullSession()} />)
    getImageUrl.mockClear()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    expect(getImageUrl.mock.calls.map(([photo]) => photo.id)).toEqual(['a', 'b'])
  })
})

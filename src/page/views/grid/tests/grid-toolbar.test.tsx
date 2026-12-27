import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { CullSession } from '../../../session/cull-session'
import { AlbumGrid } from '../album-grid'

describe('GridToolbar', () => {
  const photos = ['2019', '2020', '2020b'].map((id) =>
    aPhoto({ id, takenAt: `${id.slice(0, 4)}-06-01T10:00:00.000Z` }),
  )
  const albumIds = ['2019', '2020', '2020b']

  const renderGrid = (session: CullSession, year: number | null = null) =>
    render(
      <AlbumGrid
        {...{ session, year, viewedId: null, isUnpickedOnly: false, canDeleteUnpicked: true }}
        {...{ onCompare: vi.fn(), onView: vi.fn(), onToggleUnpicked: vi.fn() }}
        {...{ onYearChange: vi.fn(), onLeave: vi.fn(), returnPlace: null }}
      />,
    )

  afterEach(cleanup)

  it('deletes the culled of the whole album, though a year is chosen', () => {
    const session = aCullSession({ state: aCullState({ photos, culledIds: ['2019'] }) })
    renderGrid(session, 2020)

    fireEvent.click(screen.getByText('Delete the 1 culled'))

    expect(session.trashCulled).toHaveBeenCalledWith(albumIds)
  })

  it('archives the marked of the whole album, though a year is chosen', () => {
    const session = aCullSession({ state: aCullState({ photos, toArchiveIds: ['2019'] }) })
    renderGrid(session, 2020)

    fireEvent.click(screen.getByText('Archive the 1 marked'))

    expect(session.archiveMarked).toHaveBeenCalledWith(albumIds)
  })

  it('deletes the unpicked of the year chosen alone', () => {
    const session = aCullSession({ state: aCullState({ photos, pickedIds: ['2020'] }) })
    renderGrid(session, 2020)

    fireEvent.click(screen.getByText('Delete the 1 unpicked of 2020'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['2020', '2020b'])
  })

  it('says once why nothing may move while a mark is being saved', () => {
    const state = aCullState({ photos, culledIds: ['2019'], toArchiveIds: ['2020'] })
    renderGrid(aCullSession({ state, hasUnsavedMarks: true }))

    expect(screen.getAllByText('Saving marks')).toHaveLength(1)
  })
})

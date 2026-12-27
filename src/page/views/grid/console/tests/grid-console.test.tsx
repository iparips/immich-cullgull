import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../testUtils/a-photo'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import { GridArrangement } from '../../../../hooks/grid/grid-arrangement'
import type { CullSession } from '../../../../session/cull-session'
import { AlbumGrid } from '../../album-grid'

describe('GridConsole', () => {
  const albumIds = ['2019', '2020', '2020b']
  const photos = albumIds.map((id) =>
    aPhoto({ id, takenAt: `${id.slice(0, 4)}-06-01T10:00:00.000Z` }),
  )

  const renderGrid = (session: CullSession, year: number | null = null, fields = {}) => {
    const arrangement = new GridArrangement('all', year)
    return render(<AlbumGrid {...albumGridProps()} {...{ session, arrangement, ...fields }} />)
  }

  const getButtons = (kind: string) =>
    within(screen.getByLabelText(kind))
      .getAllByRole<HTMLButtonElement>('button')
      .map(({ textContent, disabled }) => [textContent, disabled])

  afterEach(cleanup)

  it('has its sections in order', () => {
    renderGrid(aCullSession())

    const sections = [...document.querySelectorAll<HTMLElement>('.console [data-kind]')]
    expect(sections.map(({ dataset }) => dataset.kind)).toEqual(['View', 'Plan', 'Act', 'Undo'])
  })

  it('has every Act and Undo button, disabled, when nothing is marked, selected or moved', () => {
    renderGrid(aCullSession())

    expect(getButtons('Act')).toEqual([
      ['Delete the culled', true],
      ['Archive the selected', true],
      ['Archive the marked', true],
      ['Delete the 3 unpicked', true],
    ])
    expect(getButtons('Undo')).toEqual([['Undo delete or archive', true]])
  })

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

  it('has no button to delete the unpicked when canDeleteUnpicked is false', () => {
    renderGrid(aCullSession(), null, { canDeleteUnpicked: false })

    expect(screen.queryByText(/^Delete the .*unpicked/)).toBeNull()
  })

  it('says once why nothing may move while a mark is being saved', () => {
    const state = aCullState({ photos, culledIds: ['2019'], toArchiveIds: ['2020'] })
    renderGrid(aCullSession({ state, hasUnsavedMarks: true }))

    expect(screen.getAllByText('Saving marks')).toHaveLength(1)
  })

  it("shows the session's message as an alert", () => {
    renderGrid(aCullSession({ message: 'Moved 2 photos to the trash.' }))

    expect(screen.getByRole('alert').textContent).toBe('Moved 2 photos to the trash.')
  })
})

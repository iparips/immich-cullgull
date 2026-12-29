import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PhotoFilter } from '../../../../../rules'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../../shared/testUtils/a-photo'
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
    const arrangement = new GridArrangement(new PhotoFilter('all', year))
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
    const kinds = sections.map(({ dataset }) => dataset.kind)
    expect(kinds).toEqual(['Metadata', 'View', 'Plan', 'Commit', 'Undo'])
  })

  it('counts every photo, those the filter shows, and the groups', () => {
    renderGrid(aCullSession({ state: aCullState({ photos }) }), 2020)

    const lines = [...screen.getByLabelText('Metadata').querySelectorAll('p')]
    expect(lines.map(({ textContent }) => textContent)).toEqual([
      'Total: 3',
      'Showing: 2',
      'No groups yet',
    ])
  })

  it('has every Commit and Undo button, disabled, when nothing is marked, selected or moved', () => {
    renderGrid(aCullSession())

    expect(getButtons('Commit')).toEqual([
      ['Delete the culled (Shift+X)', true],
      ['Archive the selected (Shift+A)', true],
      ['Delete the 3 unpicked', true],
      ['Summarise with Mistral (Shift+S)', true],
    ])
    expect(getButtons('Undo')).toEqual([['Undo (Z)', true]])
  })

  it.each([
    ['its button', () => fireEvent.click(screen.getByText('Delete the 1 culled (Shift+X)'))],
    ['Shift+X', () => fireEvent.keyDown(document.body, { key: 'X', shiftKey: true })],
  ])('deletes the culled of every year with %s, though one is chosen', (_, actFn) => {
    const session = aCullSession({ state: aCullState({ photos, culledIds: ['2019'] }) })
    renderGrid(session, 2020)

    actFn()

    expect(session.trashCulled).toHaveBeenCalledWith(albumIds)
  })

  it('deletes the unpicked of the year chosen alone', () => {
    const session = aCullSession({ state: aCullState({ photos, pickedIds: ['2020'] }) })
    renderGrid(session, 2020)

    fireEvent.click(screen.getByText('Delete the 1 unpicked of 2020'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['2020', '2020b'])
  })

  it('says how many of the unpicked the filters hide, and still deletes them', () => {
    const portrait = aPhoto({ ...photos[2], width: 3000, height: 4000 })
    const state = aCullState({ photos: [photos[0], photos[1], portrait], pickedIds: ['2020'] })
    const session = aCullSession({ state })
    const arrangement = new GridArrangement(new PhotoFilter('all', 2020, 'landscape'))
    renderGrid(session, 2020, { arrangement })

    fireEvent.click(screen.getByText('Delete the 1 unpicked of 2020 (1 hidden)'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['2020', '2020b'])
  })

  it('has no button to delete the unpicked when canDeleteUnpicked is false', () => {
    renderGrid(aCullSession(), null, { canDeleteUnpicked: false })

    expect(screen.queryByText(/^Delete the .*unpicked/)).toBeNull()
  })

  it('says once why nothing may move while a mark is being saved', () => {
    const state = aCullState({ photos, culledIds: ['2019'] })
    renderGrid(aCullSession({ state, hasUnsavedMarks: true }))

    expect(screen.getAllByText('Saving marks')).toHaveLength(1)
  })

  it("shows the session's message as an alert", () => {
    renderGrid(aCullSession({ message: 'Moved 2 photos to the trash.' }))

    expect(screen.getByRole('alert').textContent).toBe('Moved 2 photos to the trash.')
  })

  it("shows why the grid shows above the session's message", () => {
    renderGrid(aCullSession({ message: '1 photo archived.' }), null, { notice: 'It has gone.' })

    const alerts = screen.getAllByRole('alert').map(({ textContent }) => textContent)
    expect(alerts).toEqual(['It has gone.', '1 photo archived.'])
  })
})

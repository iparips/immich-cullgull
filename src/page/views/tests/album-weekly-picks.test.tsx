import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { aPick, someWeeklyPicks } from '../../../testUtils/weekly-picks'
import { AlbumView } from '../album-view'

const contents = {
  photos: ['a', 'b', 'c', 'd'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
  pickedIds: [],
  culledIds: [],
  toArchiveIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

const getSelectedIds = () =>
  [...document.querySelectorAll<HTMLElement>('.cell[aria-selected="true"]')].map(
    ({ dataset }) => dataset.photoId,
  )

describe('AlbumView, with the weekly picks', () => {
  let fake: ReturnType<typeof aPageApi>

  /** The list has b, and nothing was found in c. */
  const openWeeklyPicks = async () => {
    render(<AlbumView api={fake.api} album={{ id: 'album-1', name: 'To Look Up' }} />)
    fireEvent.click(await screen.findByAltText('b.jpg'))
    fireEvent.click(screen.getByAltText('c.jpg'))
    fireEvent.click(screen.getByText('Summarise the 2 selected with Mistral (Shift+S)'))
    await screen.findByText(/^Nothing found in 1 of 2/)
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue(contents)
    fake.readOtherAlbumNames.mockResolvedValue({})
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    fake.readWeeklyPicks.mockResolvedValue(
      someWeeklyPicks({ picks: [aPick({ photoIds: ['b'] })], nothingFoundIds: ['c'] }),
    )
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('goes from the grid to the weekly picks, and back with the same photos selected', async () => {
    await openWeeklyPicks()
    expect(document.querySelectorAll('.cell')).toHaveLength(0)

    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(getSelectedIds()).toEqual(['b', 'c'])
  })

  it('keeps the selection after viewing one photo, and another from there', async () => {
    await openWeeklyPicks()
    fireEvent.keyDown(document.body, { key: 'Escape' })

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(document.querySelectorAll('.cell')).toHaveLength(4)
    expect(getSelectedIds()).toEqual(['b', 'c'])
  })

  describe('when the list is copied and its screenshots deleted', () => {
    const outcome = { trashedIds: ['b', 'c'], archivedIds: [], keptIds: [], failure: null }
    const copyAndDelete = () => fireEvent.click(screen.getByText('Copy and delete 2'))

    beforeEach(() => {
      vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.resolve() } })
    })

    it('returns to the grid at its last place, with the count, the undo button, and nothing left selected', async () => {
      fake.applyMarks.mockResolvedValue(outcome)
      await openWeeklyPicks()

      copyAndDelete()

      expect((await screen.findByText("2 photos moved to Immich's trash.")).role).toBe('alert')
      expect(screen.getByText('Undo delete of 2 (Z)')).toBeTruthy()
      expect(getSelectedIds()).toEqual([])
      const focused = document.querySelector<HTMLElement>('.cell[aria-current="true"]')
      expect(focused?.dataset.photoId).toBe('d')
    })

    it('stays on the list, with the message, when deleting fails', async () => {
      const failure = 'Immich said no'
      fake.applyMarks.mockResolvedValue({
        ...outcome,
        trashedIds: [],
        keptIds: ['b', 'c'],
        failure,
      })
      await openWeeklyPicks()

      copyAndDelete()

      expect((await screen.findByRole('alert')).textContent).toContain(failure)
      expect(document.querySelector('.picks-text')).toBeTruthy()
    })
  })
})

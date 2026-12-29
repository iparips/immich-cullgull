import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { moveInHistory } from '../../../testUtils/move-in-history'
import { reloadPage, renderAlbum } from '../../../testUtils/render-album'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { aPick, someWeeklyPicks } from '../../../testUtils/weekly-picks'

const contents = {
  photos: ['a', 'b', 'c', 'd'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
  pickedIds: [],
  culledIds: [],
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
    renderAlbum(fake, { id: 'album-1', name: 'To Look Up' })
    fireEvent.click(await screen.findByAltText('b.jpg'))
    fireEvent.click(screen.getByAltText('c.jpg'))
    fireEvent.click(screen.getByText('Summarise the 2 selected with Mistral (Shift+S)'))
    await screen.findByText(/^Nothing found in 1 of 2/)
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue(contents)
    fake.readOtherAlbums.mockResolvedValue({})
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

  describe('when the list was not kept', () => {
    const NOT_KEPT = 'That list of weekly picks was not kept, so the album shows instead.'

    it('shows the grid and says so after a reload, and has nothing read again', async () => {
      await openWeeklyPicks()

      reloadPage(fake)

      expect((await screen.findByRole('alert')).textContent).toBe(NOT_KEPT)
      expect(document.querySelectorAll('.cell')).toHaveLength(4)
      expect(fake.readWeeklyPicks).toHaveBeenCalledOnce()
    })

    it('shows the grid and says so on going back, then forward', async () => {
      await openWeeklyPicks()
      await moveInHistory(-1)
      expect(getSelectedIds()).toEqual(['b', 'c'])

      await moveInHistory(1)

      expect(screen.getByRole('alert').textContent).toBe(NOT_KEPT)
      expect(window.location.pathname).toBe('/album/album-1')
    })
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

    it('still shows the screenshots sent while those left are read again', async () => {
      const reading = Promise.withResolvers<typeof contents>()
      fake.applyMarks.mockResolvedValue({ ...outcome, trashedIds: ['b'], keptIds: ['c'] })
      await openWeeklyPicks()
      fake.readAlbum.mockReturnValue(reading.promise)

      copyAndDelete()
      await expect.poll(() => fake.readAlbum.mock.calls.length).toBe(2)

      expect(screen.getByAltText('b.jpg')).toBeTruthy()
    })

    it('stays on a photo opened before the delete ends', async () => {
      const moving = Promise.withResolvers<typeof outcome>()
      fake.applyMarks.mockReturnValue(moving.promise)
      await openWeeklyPicks()
      copyAndDelete()
      await expect.poll(() => fake.applyMarks.mock.calls.length).toBe(1)
      await moveInHistory(-1)
      fireEvent.doubleClick(screen.getByAltText('a.jpg'))

      moving.resolve(outcome)

      expect(await screen.findByText("2 photos moved to Immich's trash.")).toBeTruthy()
      expect(screen.getByText('1 of 2')).toBeTruthy()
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

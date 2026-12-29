import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { moveInHistory } from '../../../testUtils/move-in-history'
import { reloadPage, renderAlbum } from '../../../testUtils/render-album'

const photos = ['a', 'b', 'c', 'd'].map((id, index) =>
  aPhoto({ id, fileName: `${id}.jpg`, takenAt: `202${index}-05-01T10:00:00.000Z` }),
)
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
const getIds = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].map(({ dataset }) => dataset.photoId)
const getGridIds = () => getIds('.cell')
/** Those side by side, or the one open. */
const getOpenIds = () => getIds('.tile')
const getPath = () => window.location.pathname + window.location.search
const choose = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const compare = (...ids: string[]) => {
  ids.forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
  press('Enter')
}

describe('moving between the views of an album', () => {
  let fake: ReturnType<typeof aPageApi>

  const openAlbum = async (view = '') => {
    renderAlbum(fake, { id: 'album-1', name: 'Any' }, view)
    await screen.findByAltText('a.jpg')
  }
  const reload = async () => {
    reloadPage(fake)
    await screen.findByAltText('a.jpg')
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      ...{ photos, pickedIds: ['b'], culledIds: ['d'], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })
    fake.readOtherAlbums.mockResolvedValue({})
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  describe('from one photo', () => {
    beforeEach(async () => {
      await openAlbum()
      fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    })

    it('goes back through every photo to the grid, having read the album once', async () => {
      press('ArrowRight')
      expect(getPath()).toBe('/album/album-1/photo/b')

      await moveInHistory(-1)
      expect(getOpenIds()).toEqual(['a'])

      await moveInHistory(-1)
      expect(getGridIds()).toEqual(['a', 'b', 'c', 'd'])
      expect(fake.readAlbum).toHaveBeenCalledOnce()
    })

    it('has the focus on the photo last shown when going back to the grid', async () => {
      press('ArrowRight')
      press('ArrowRight')
      await moveInHistory(-1)

      await moveInHistory(-2)

      expect(getIds('.cell[aria-current="true"]')).toEqual(['b'])
    })

    it('shows the photo again on going back after "Back to the grid"', async () => {
      press('Escape')
      expect(getPath()).toBe('/album/album-1')

      await moveInHistory(-1)

      expect(getOpenIds()).toEqual(['a'])
    })

    it('shows the photo again after a reload', async () => {
      await reload()

      expect(getOpenIds()).toEqual(['a'])
    })
  })

  it('keeps its place in the grid on going back to a photo deleted there', async () => {
    fake.applyMarks.mockResolvedValue({
      ...{ trashedIds: ['d'], archivedIds: [], keptIds: [], failure: null },
    })
    await openAlbum()
    const photo = screen.getByAltText('d.jpg')
    // A double click in a browser is two clicks first, which give the photo the focus.
    fireEvent.click(photo)
    fireEvent.click(photo)
    fireEvent.doubleClick(photo)
    press('Escape')
    press('X', true)
    await waitFor(() => expect(getGridIds()).toEqual(['a', 'b', 'c']))

    await moveInHistory(-1)

    expect(getPath()).toBe('/album/album-1')
    expect(getIds('.cell[aria-current="true"]')).toEqual(['c'])
  })

  describe('with the filters', () => {
    it.each([
      ['a mark', () => choose('Photos to show', 'picked'), '?show=picked'],
      ['a year', () => choose('Year', '2021'), '?year=2021'],
      ['an orientation', () => choose('Orientation', 'portrait'), '?orientation=portrait'],
      ['months', () => fireEvent.click(screen.getByText('Group by month')), '?month=on'],
    ])(
      'puts %s chosen in the address, and takes it off on going back',
      async (_, actFn, search) => {
        await openAlbum()
        const before = document.querySelector('.grid-layout')?.innerHTML

        actFn()
        expect(getPath()).toBe(`/album/album-1${search}`)
        expect(document.querySelector('.grid-layout')?.innerHTML).not.toBe(before)

        await moveInHistory(-1)
        expect(getPath()).toBe('/album/album-1')
        expect(getGridIds()).toEqual(['a', 'b', 'c', 'd'])
        expect(screen.getByText('Group by month').getAttribute('aria-pressed')).toBe('false')
      },
    )

    it('shows the photos of an address alone, and keeps its filters on opening one', async () => {
      await openAlbum('?show=unpicked')
      expect(getGridIds()).toEqual(['a', 'c', 'd'])

      fireEvent.doubleClick(screen.getByAltText('c.jpg'))

      expect(getPath()).toBe('/album/album-1/photo/c?show=unpicked')
      expect(screen.getByText('2 of 3')).toBeTruthy()
    })
  })

  describe('from photos side by side', () => {
    it('shows the same photos after a reload', async () => {
      await openAlbum()
      compare('a', 'c')
      expect(getPath()).toBe('/album/album-1/compare')

      await reload()

      expect(getOpenIds()).toEqual(['a', 'c'])
    })

    it('shows those left after a reload with one taken out, and then the grid on going back', async () => {
      await openAlbum()
      compare('a', 'c')
      press('ArrowRight')
      press('u')

      await reload()
      expect(getOpenIds()).toEqual(['a'])

      await moveInHistory(-1)
      expect(getGridIds()).toEqual(['a', 'b', 'c', 'd'])
    })

    it('shows the grid, with no reason, once the last photo is taken out', async () => {
      await openAlbum()
      compare('a', 'c')

      press('u')
      press('u')

      expect(getPath()).toBe('/album/album-1')
      expect(getGridIds()).toHaveLength(4)
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('shows the last photo taken out again on going back', async () => {
      await openAlbum()
      compare('a', 'c')
      press('u')
      press('u')

      await moveInHistory(-1)

      expect(getOpenIds()).toEqual(['c'])
    })

    it("shows the grid, at the grid's address, when the browser kept no photos", async () => {
      await openAlbum('/compare')

      expect(getPath()).toBe('/album/album-1')
      expect(getGridIds()).toHaveLength(4)
    })

    it('downloads the photos of the comparison gone to directly from another', async () => {
      await openAlbum()
      compare('a', 'b')
      press('Escape')
      compare('a', 'c')

      await moveInHistory(-2)

      expect(getOpenIds()).toEqual(['a', 'b'])
      const downloadedIds = fake.downloadFullSize.mock.calls.map(([{ id }]) => id)
      expect(downloadedIds.slice(-2)).toEqual(['a', 'b'])
    })
  })

  it('can still undo a delete after moving away and back', async () => {
    fake.applyMarks.mockResolvedValue({
      ...{ trashedIds: ['d'], archivedIds: [], keptIds: [], failure: null },
    })
    await openAlbum()
    press('X', true)
    await waitFor(() => expect(getGridIds()).toEqual(['a', 'b', 'c']))

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    await moveInHistory(-1)

    expect(screen.getByText('Undo delete of 1 (Z)')).toBeTruthy()
  })
})

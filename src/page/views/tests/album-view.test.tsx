import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { anAddableAlbum } from '../../../testUtils/an-addable-album'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { AlbumView } from '../album-view'

const album = { id: 'album-1', name: 'Beach Holiday', photoCount: 1 }

const contents = {
  photos: ['a', 'b'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
  pickedIds: [],
  culledIds: [],
  lookedAtIds: [],
  isTrashOn: true,
  hasMistralKey: true,
  fullSizePixelBudget: 9,
}

describe('AlbumView', () => {
  let fake: ReturnType<typeof aPageApi>

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue(contents)
    fake.readOtherAlbums.mockResolvedValue({})
    fake.markLookedAt.mockResolvedValue()
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the photos once they are read', async () => {
    render(<AlbumView api={fake.api} album={album} />)

    expect(screen.getByText('Reading photos')).toBeTruthy()
    expect(await screen.findByAltText('a.jpg')).toBeTruthy()
  })

  it('opens the compare view, and returns to the grid after the last group', async () => {
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')

    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(document.querySelectorAll('.tile')).toHaveLength(2)

    fireEvent.keyDown(document.body, { key: 'n' })
    expect(await screen.findByText('No groups yet')).toBeTruthy()
    expect(document.querySelectorAll('.tile')).toHaveLength(0)
    expect(fake.markLookedAt).toHaveBeenCalledWith(['a', 'b'])
  })

  it('returns to the grid from the compare view with Escape, though a group is left', async () => {
    const photos = ['00', '01', '30', '31'].map((second) =>
      aPhoto({ id: second, fileName: `${second}.jpg`, takenAt: `2026-05-01T10:00:${second}.000Z` }),
    )
    fake.readAlbum.mockResolvedValue({ ...contents, photos })
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('00.jpg')

    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyDown(document.body, { key: 'Enter' })
    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(await screen.findByText('Group 1 of 1 selected, 2 photos')).toBeTruthy()
  })

  it('keeps showing only the unpicked after a photo is viewed, until all are asked for', async () => {
    fake.readAlbum.mockResolvedValue({ ...contents, pickedIds: ['a'] })
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')

    fireEvent.change(screen.getByLabelText('Photos to show'), { target: { value: 'unpicked' } })
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(screen.getByText('1 of 1')).toBeTruthy()

    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByAltText('a.jpg')).toBeNull()
    fireEvent.change(screen.getByLabelText('Photos to show'), { target: { value: 'all' } })
    expect(screen.getByAltText('a.jpg')).toBeTruthy()
  })

  it('keeps the open photo listed once it no longer passes the filter', async () => {
    fake.setMark.mockResolvedValue()
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    fireEvent.change(screen.getByLabelText('Photos to show'), { target: { value: 'unpicked' } })
    fireEvent.keyDown(document.body, { key: 'Enter' })

    fireEvent.keyDown(document.body, { key: 'p' })

    expect(screen.getByText('Pick (P)').getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('1 of 2')).toBeTruthy()
  })

  it('compares selected photos without a group, until the last is taken out', async () => {
    render(<AlbumView api={fake.api} album={album} />)

    fireEvent.click(await screen.findByAltText('a.jpg'))
    fireEvent.click(screen.getByAltText('b.jpg'))
    fireEvent.click(screen.getByText('Compare the 2 selected (Enter)'))
    expect(document.querySelectorAll('.tile')).toHaveLength(2)

    fireEvent.keyDown(document.body, { key: 'u' })
    expect(document.querySelectorAll('.tile')).toHaveLength(1)
    fireEvent.keyDown(document.body, { key: 'u' })
    expect(await screen.findByText('No groups yet')).toBeTruthy()
    expect(fake.markLookedAt).not.toHaveBeenCalled()
  })

  it('goes from one photo to the next, then to its group', async () => {
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    fireEvent.keyDown(document.body, { key: 'a' })

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(screen.queryByAltText('a.jpg')).toBeNull()
    expect(screen.getByAltText('b.jpg')).toBeTruthy()

    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(document.querySelectorAll('.tile')).toHaveLength(2)
  })

  it('returns to the grid at the photo last seen alone', async () => {
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')

    fireEvent.keyDown(document.body, { key: 'Enter' })
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'Escape' })

    const focused = document.querySelector<HTMLElement>('.cell[aria-current="true"]')
    expect(focused?.dataset.photoId).toBe('b')
  })

  it('keeps to the chosen year in the grid and while viewing one photo', async () => {
    const photos = ['2019', '2021'].map((id) =>
      aPhoto({ id, fileName: `${id}.jpg`, takenAt: `${id}-06-01T10:00:00.000Z` }),
    )
    fake.readAlbum.mockResolvedValue({ ...contents, photos })
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('2019.jpg')

    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2021' } })
    expect(screen.queryByAltText('2019.jpg')).toBeNull()

    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(screen.getByText('1 of 1')).toBeTruthy()
  })

  it.each([
    ['album-1', ['Delete the 1 culled (Shift+X)', 'Delete the 1 unpicked']],
    ['timeline', ['Delete the 1 culled (Shift+X)']],
  ])('offers in the grid of %s to delete %j', async (id, expected) => {
    fake.readAlbum.mockResolvedValue({ ...contents, pickedIds: ['a'], culledIds: ['b'] })
    render(<AlbumView api={fake.api} album={{ id, name: 'Any' }} />)
    await screen.findByAltText('a.jpg')

    const buttons = screen.queryAllByText(/^Delete the/)

    expect(buttons.map(({ textContent }) => textContent)).toEqual(expected)
  })

  it.each([
    ['album-1', 'false'],
    ['timeline', 'true'],
  ])('opens %s with "Group by month" pressed: %s', async (id, expected) => {
    render(<AlbumView api={fake.api} album={{ id, name: 'Any' }} />)
    await screen.findByAltText('a.jpg')

    expect(screen.getByText('Group by month').getAttribute('aria-pressed')).toBe(expected)
  })

  it('links to the other albums in the grid and for one photo, but not side by side', async () => {
    const link = 'Choose another album'
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    expect(screen.queryByText(link)).toBeTruthy()

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    expect(screen.queryByText(link)).toBeTruthy()

    fireEvent.keyDown(document.body, { key: 'Escape' })
    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(document.querySelectorAll('.tile')).toHaveLength(2)
    expect(screen.queryByText(link)).toBeNull()
  })

  it('has an undo button in every view, but never in the header', async () => {
    const getUndoCounts = () =>
      ['main', 'header'].map(
        (selector) =>
          [...document.querySelectorAll(`${selector} button`)].filter(({ textContent }) =>
            textContent.startsWith('Undo'),
          ).length,
      )
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    expect(getUndoCounts()).toEqual([1, 0])

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    expect(getUndoCounts()).toEqual([1, 0])

    fireEvent.keyDown(document.body, { key: 'Escape' })
    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(getUndoCounts()).toEqual([1, 0])
  })

  it('shows the message above the photos side by side', async () => {
    fake.setMark.mockRejectedValue(new Error('Immich said no'))
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    fireEvent.keyDown(document.body, { key: 'a' })
    fireEvent.keyDown(document.body, { key: 'Enter' })

    fireEvent.keyDown(document.body, { key: 'p' })

    expect((await screen.findByRole('alert')).nextElementSibling?.className).toBe('compare')
  })

  it('shows the message in the console in the grid, and above an open photo', async () => {
    fake.setMark.mockRejectedValue(new Error('Immich said no'))
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')

    fireEvent.keyDown(document.body, { key: 'p' })
    expect((await screen.findByRole('alert')).closest('.console')).toBeTruthy()

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    expect(
      screen.getByRole('alert').nextElementSibling?.contains(screen.getByText('1 of 2')),
    ).toBeTruthy()
  })

  it('offers every album but the open one when a photo in the grid is right-clicked', async () => {
    const albums = [
      anAddableAlbum({ id: 'album-1', name: 'Beach Holiday' }),
      anAddableAlbum({ id: 'album-2', name: 'Prints' }),
    ]
    fake.listAddableAlbums.mockResolvedValue({ albums, recentAlbumIds: [] })
    render(<AlbumView api={fake.api} album={album} />)

    fireEvent.contextMenu(await screen.findByAltText('a.jpg'))

    expect(await screen.findByText('Prints')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Beach Holiday' })).toBeNull()
  })

  it.each([
    ['alone', () => fireEvent.doubleClick(screen.getByAltText('a.jpg'))],
    [
      'side by side',
      () => ['a', 'Enter'].forEach((key) => fireEvent.keyDown(document.body, { key })),
    ],
  ])("leaves the browser's menu alone when a photo is opened %s", async (_, openFn) => {
    render(<AlbumView api={fake.api} album={album} />)
    await screen.findByAltText('a.jpg')
    openFn()

    const isLeftToBrowser = fireEvent.contextMenu(screen.getByAltText('a.jpg'))

    expect(document.querySelector('.grid')).toBeNull()
    expect(isLeftToBrowser).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it("shows the session's message", async () => {
    fake.readAlbum.mockRejectedValue(new Error('Immich said no'))

    render(<AlbumView api={fake.api} album={album} />)

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The album could not be opened. Immich said no',
    )
  })
})

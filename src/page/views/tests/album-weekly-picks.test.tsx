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
    fireEvent.click(screen.getByText('Summarise the 2 selected with Mistral'))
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

  it('starts with nothing selected after viewing one photo, though weekly picks were open before', async () => {
    await openWeeklyPicks()
    fireEvent.keyDown(document.body, { key: 'Escape' })

    fireEvent.doubleClick(screen.getByAltText('a.jpg'))
    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(document.querySelectorAll('.cell')).toHaveLength(4)
    expect(getSelectedIds()).toEqual([])
  })
})

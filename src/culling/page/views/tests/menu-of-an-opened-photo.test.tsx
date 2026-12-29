import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { anAddableAlbum } from '../../../testUtils/an-addable-album'
import { anAlbumChangeOutcome } from '../../../testUtils/an-album-change-outcome'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { renderAlbum } from '../../../testUtils/render-album'

const HOLIDAY = { id: 'album-1', name: 'Holiday' }
const BEACH = anAddableAlbum({ id: 'album-2', name: 'Beach' })
const addedToBeach = {
  ...{ albumId: BEACH.id, inAlbumIds: ['b'], addedCount: 1, alreadyInCount: 0 },
  ...{ refusals: [], rememberFailure: null },
}
const press = (key: string) => fireEvent.keyDown(document.body, { key })
/** Lets the answer arrive too. */
const clickAndSettle = (element: HTMLElement) =>
  act(() => {
    fireEvent.click(element)
    return Promise.resolve()
  })
const getOpenIds = () =>
  [...document.querySelectorAll<HTMLElement>('.tile')].map(({ dataset }) => dataset.photoId)

describe('the album menu of an opened photo', () => {
  let fake: ReturnType<typeof aPageApi>

  const openMenu = async (photoId: string) => {
    fireEvent.contextMenu(screen.getByAltText(`${photoId}.jpg`))
    await screen.findByText('Beach')
  }
  const untickHoliday = async (photoId: string) => {
    fake.removeFromAlbum.mockResolvedValue(anAlbumChangeOutcome({ changedIds: [photoId] }))
    await clickAndSettle(screen.getByRole('checkbox', { name: 'Holiday' }))
  }

  beforeEach(async () => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      photos: ['a', 'b', 'c', 'd'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
      ...{ pickedIds: [], culledIds: [], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })
    fake.readOtherAlbums.mockResolvedValue({})
    fake.listAddableAlbums.mockResolvedValue({
      albums: [anAddableAlbum(HOLIDAY), BEACH],
      recentAlbumIds: [],
    })
    fake.addToAlbum.mockResolvedValue(addedToBeach)
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    stubResizeObserver()
    renderAlbum(fake, HOLIDAY)
    await screen.findByAltText('a.jpg')
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('adds only the photo right-clicked, side by side', async () => {
    ;['a', 'b', 'c'].forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
    press('Enter')
    await openMenu('b')

    await clickAndSettle(screen.getByText('Beach'))

    expect(fake.addToAlbum.mock.calls).toEqual([['album-2', ['b']]])
    expect(getOpenIds()).toEqual(['a', 'b', 'c'])
  })

  it('stays open on the photo taken out, to add it elsewhere, though the next one shows', async () => {
    fireEvent.doubleClick(screen.getByAltText('b.jpg'))
    await openMenu('b')

    await untickHoliday('b')
    expect(getOpenIds()).toEqual(['c'])
    await clickAndSettle(screen.getByText('Beach'))

    expect(fake.removeFromAlbum.mock.calls).toEqual([['album-1', ['b']]])
    expect(fake.addToAlbum.mock.calls).toEqual([['album-2', ['b']]])
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

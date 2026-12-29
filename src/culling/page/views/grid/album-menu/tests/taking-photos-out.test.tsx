import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../../shared/testUtils/a-photo'
import { renderAlbum } from '../../../../../testUtils/render-album'
import { anAddableAlbum } from '../../../../../testUtils/an-addable-album'

const HOLIDAY = { id: 'album-1', name: 'Holiday' }

describe('AlbumView, taking its only photo out of the open album', () => {
  let fake: ReturnType<typeof aPageApi>

  const getBox = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Holiday' })

  const answerReads = () => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({})
    fake.listAddableAlbums.mockResolvedValue({
      albums: [anAddableAlbum(HOLIDAY)],
      recentAlbumIds: [],
    })
    fake.readAlbum.mockResolvedValue({
      photos: [aPhoto({ id: 'a', fileName: 'a.jpg' })],
      pickedIds: [],
      culledIds: [],
      lookedAtIds: [],
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
  }

  beforeEach(async () => {
    answerReads()
    fake.removeFromAlbum.mockResolvedValue({
      albumId: HOLIDAY.id,
      changedIds: ['a'],
      unchangedIds: [],
      refusals: [],
      failure: null,
    })
    renderAlbum(fake, HOLIDAY)
    fireEvent.contextMenu(await screen.findByAltText('a.jpg'))
    await act(() => Promise.resolve())
    fireEvent.click(getBox())
    await expect.poll(() => screen.queryByAltText('a.jpg')).toBeNull()
  })

  afterEach(cleanup)

  it('keeps the menu open, with the album unticked', () => {
    expect(getBox().checked).toBe(false)
  })

  it('puts it back in the grid with Z, once the menu is closed', async () => {
    fake.putBackInAlbum.mockResolvedValue({
      albumId: HOLIDAY.id,
      changedIds: ['a'],
      unchangedIds: [],
      refusals: [],
      failure: null,
    })
    fireEvent.mouseDown(screen.getByRole('dialog'))

    fireEvent.keyDown(document.body, { key: 'z' })

    expect(await screen.findByAltText('a.jpg')).toBeTruthy()
    expect(fake.putBackInAlbum.mock.calls).toEqual([[HOLIDAY.id, ['a']]])
  })
})

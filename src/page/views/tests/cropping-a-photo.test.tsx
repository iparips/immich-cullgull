import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../testUtils/a-crop-start'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { renderAlbum } from '../../../testUtils/render-album'

const album = { id: 'album-1', name: 'Beach Holiday' }

describe('AlbumView, cropping the open photo', () => {
  let fake: ReturnType<typeof aPageApi>
  const photo = aPhoto({ id: 'a', fileName: 'a.jpg' })
  const cropped = { ...photo, height: 2000, isEdited: true, pictureVersion: 'v2' }
  const press = (key: string) => fireEvent.keyDown(document.body, { key })

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      photos: [photo],
      ...{ pickedIds: [], culledIds: [], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })
    fake.readOtherAlbums.mockResolvedValue({})
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    fake.readCropStart.mockResolvedValue(aCropStart())
    const undo = { kind: 'edit' as const, edits: [] }
    fake.saveCrop.mockResolvedValue({ photo: cropped, undo, failure: null })
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('closes the tool, and shows the picture under its new version', async () => {
    renderAlbum(fake, album, '/photo/a')
    await screen.findByText('Crop (C)')
    press('c')
    fireEvent.click(await screen.findByText('3:2'))

    press('Enter')

    const image = await screen.findByAltText<HTMLImageElement>('a.jpg')
    expect(image.getAttribute('src')).toBe('/api/photos/a/preview?edited=1&v=v2')
    await waitFor(() => expect(screen.getByText('Undo crop (Z)')).toBeTruthy())
  })
})

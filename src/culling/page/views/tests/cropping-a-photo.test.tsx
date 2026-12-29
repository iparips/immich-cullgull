import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../testUtils/a-crop-start'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { stubElementSize, stubResizeObserver } from '../../../testUtils/fake-layout'
import { moveInHistory } from '../../../testUtils/move-in-history'
import { renderAlbum } from '../../../testUtils/render-album'

const album = { id: 'album-1', name: 'Beach Holiday' }

describe('AlbumView, cropping the open photo', () => {
  let fake: ReturnType<typeof aPageApi>
  const photo = aPhoto({ id: 'a', fileName: 'a.jpg' })
  const cropped = { ...photo, height: 2000, isEdited: true, pictureVersion: 'v2' }
  const newPhoto = { ...photo, id: 'z', fileName: 'a-cropped.jpg' }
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
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('closes the tool, and shows the picture under its new version', async () => {
    renderAlbum(fake, album, '/photo/a')
    await screen.findByText('Crop (R)')
    press('r')
    fireEvent.click(await screen.findByText('3:2'))

    press('Enter')

    const image = await screen.findByAltText<HTMLImageElement>('a.jpg')
    expect(image.getAttribute('src')).toBe('/api/photos/a/preview?edited=1&v=v2')
    await waitFor(() => expect(screen.getByText('Undo crop (Z)')).toBeTruthy())
  })

  describe('with a tilt, which makes a new photo', () => {
    const getPath = () => window.location.pathname
    const getFocused = () =>
      document.querySelector('[aria-current="true"] img')?.getAttribute('alt')
    const saveTilted = async (albums = [album]) => {
      const original = { photoId: 'a', albums, isFavourite: false, mark: 'none' as const }
      const undo = { kind: 'replacement' as const, original }
      fake.saveCrop.mockResolvedValue({ photo: newPhoto, undo, failure: null })
      fake.undoCrop.mockResolvedValue({ photo, failure: null })
      renderAlbum(fake, album, '/photo/a')
      await screen.findByText('Crop (R)')
      press('r')
      await screen.findByRole('slider')
      press('ArrowRight')
      press('Enter')
      await screen.findByText(/^Saved as a-cropped.jpg/)
    }

    it('shows the new photo at its own address, with no step added', async () => {
      const stepCount = window.history.length

      await saveTilted()

      expect(screen.getByAltText('a-cropped.jpg')).toBeTruthy()
      expect(getPath()).toBe('/album/album-1/photo/z')
      // Opening the album itself adds one.
      expect(window.history.length).toBe(stepCount + 1)
    })

    it('goes back to the grid with the focus on the new photo', async () => {
      await saveTilted()

      press('Escape')

      expect(getPath()).toBe('/album/album-1')
      expect(getFocused()).toBe('a-cropped.jpg')
    })

    it('shows the new photo at an earlier step that names the original', async () => {
      window.history.pushState(null, '', '/album/album-1/photo/a')
      await saveTilted()

      await moveInHistory(-1)

      await waitFor(() => expect(getPath()).toBe('/album/album-1/photo/z'))
      expect(screen.getByAltText('a-cropped.jpg')).toBeTruthy()
    })

    it('shows the original at its address once undone', async () => {
      await saveTilted()

      press('z')

      expect(await screen.findByAltText('a.jpg')).toBeTruthy()
      expect(getPath()).toBe('/album/album-1/photo/a')
    })

    it('puts the focus on the original once undone in the grid', async () => {
      await saveTilted()
      press('Escape')

      press('z')

      await waitFor(() => expect(getFocused()).toBe('a.jpg'))
    })

    it('keeps the photo selected in the grid, through the crop and once undone', async () => {
      const getSelected = () =>
        document.querySelector('[aria-selected="true"] img')?.getAttribute('alt')
      await saveTilted()
      press('Escape')
      press(' ')

      press('z')

      await waitFor(() => expect(getSelected()).toBe('a.jpg'))
    })

    it('opens the tool on the original, with the frame of the crop, to change it', async () => {
      await saveTilted()
      stubElementSize(1000, 1000)
      press('r')

      await screen.findByText('0.1°')
      const cropped = await screen.findByAltText('a-cropped.jpg')
      expect(cropped.getAttribute('src')).toBe('/api/photos/a/preview')
      press('ArrowRight')
      press('Enter')

      await waitFor(() => expect(fake.saveCrop).toHaveBeenCalledTimes(2))
      const [photoId, { frame }] = fake.saveCrop.mock.calls[1]
      expect(photoId).toBe('a')
      expect(frame.tilt).toBe(0.2)
    })

    it('opens the original again after a reload', async () => {
      await saveTilted()
      cleanup()
      const contents = await fake.api.readAlbum('album-1')
      fake.readAlbum.mockResolvedValue({ ...contents, photos: [newPhoto] })
      renderAlbum(fake, album, '/photo/z')
      await screen.findByText('Crop (R)')

      press('r')

      await screen.findByText('0.1°')
      expect(fake.readCropStart.mock.lastCall?.[0]).toBe('a')
    })

    it('opens the new photo itself when the original cannot be read', async () => {
      await saveTilted()
      fake.readCropStart.mockRejectedValueOnce(new Error('It is gone.'))

      press('r')

      await screen.findByText('0.0°')
      expect(fake.readCropStart.mock.lastCall?.[0]).toBe('z')
      expect(screen.queryByText(/It is gone/)).toBeNull()
    })

    it('shows the next photo in an album one may only view', async () => {
      const next = aPhoto({ id: 'b', fileName: 'b.jpg', takenAt: '2026-06-01T10:00:00.000Z' })
      const contents = await fake.api.readAlbum('album-1')
      fake.readAlbum.mockResolvedValue({ ...contents, photos: [photo, next] })

      await saveTilted([])

      expect(await screen.findByAltText('b.jpg')).toBeTruthy()
      expect(getPath()).toBe('/album/album-1/photo/b')
    })
  })
})

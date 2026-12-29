import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { moveInHistory } from '../../../testUtils/move-in-history'
import type { AlbumSummary } from '../../../../shared/wire/models/album-summary'
import { App } from '../app'

const BEACH = {
  id: 'album-1',
  name: 'Beach Holiday',
  photoCount: 3,
  createdAt: '2026-05-01T10:00:00.000Z',
}
const getHeading = () => screen.getByRole('heading').textContent

describe('App', () => {
  let fake: ReturnType<typeof aPageApi>

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockReturnValue(new Promise(() => {}))
  })

  afterEach(cleanup)

  it('shows an album once it is chosen, and the list again on going back', async () => {
    fake.listAlbums.mockResolvedValue([BEACH])
    render(<App api={fake.api} />)

    fireEvent.click(await screen.findByText('Beach Holiday'))

    expect(fake.readAlbum).toHaveBeenCalledWith('album-1')
    expect(getHeading()).toBe('Beach Holiday')
    expect(window.location.pathname).toBe('/album/album-1')
    expect(fake.listAlbums).toHaveBeenCalledOnce()

    await moveInHistory(-1)
    expect(getHeading()).toBe('Immich Cullgull')
  })

  it('opens the whole timeline', () => {
    fake.listAlbums.mockReturnValue(new Promise(() => {}))
    render(<App api={fake.api} />)

    fireEvent.click(screen.getByText('All photos in the timeline'))

    expect(fake.readAlbum).toHaveBeenCalledWith('timeline')
    expect(getHeading()).toBe('All photos in the timeline')
  })

  describe('at an address opened from a bookmark', () => {
    const openAddress = (path: string) => {
      window.history.pushState(null, '', path)
      render(<App api={fake.api} />)
    }

    it("shows the album's name once the list of albums is read", async () => {
      fake.listAlbums.mockResolvedValue([BEACH])

      openAddress('/album/album-1')

      expect(getHeading()).toBe('Album')
      await expect.poll(getHeading).toBe('Beach Holiday')
    })

    it("shows the timeline's name at once, and reads no list", () => {
      openAddress('/album/timeline')

      expect(getHeading()).toBe('All photos in the timeline')
      expect(fake.listAlbums).not.toHaveBeenCalled()
    })

    it('shows the list of albums, and says why, when the album has gone', async () => {
      fake.listAlbums.mockResolvedValue([BEACH])

      openAddress('/album/album-2')

      expect((await screen.findByRole('alert')).textContent).toBe(
        'That album is no longer in Immich.',
      )
      expect(getHeading()).toBe('Immich Cullgull')
      expect(window.location.pathname).toBe('/')
    })

    it('gives no reason when the user went back before the answer came', async () => {
      const listing = Promise.withResolvers<AlbumSummary[]>()
      fake.listAlbums.mockReturnValueOnce(listing.promise).mockResolvedValue([BEACH])
      openAddress('/album/album-2')
      await moveInHistory(-1)

      await act(async () => {
        listing.resolve([BEACH])
        await listing.promise
      })

      expect(getHeading()).toBe('Immich Cullgull')
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('stays in the album, headed "Album", when the list cannot be read', async () => {
      fake.listAlbums.mockRejectedValue(new Error('Immich said no'))
      openAddress('/album/album-1')

      await act(() => Promise.resolve())

      expect(getHeading()).toBe('Album')
      expect(window.location.pathname).toBe('/album/album-1')
    })
  })
})

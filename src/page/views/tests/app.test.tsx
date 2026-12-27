import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { App } from '../app'

describe('App', () => {
  afterEach(cleanup)

  it('shows an album once it is chosen', async () => {
    const { api, listAlbums, readAlbum } = aPageApi()
    listAlbums.mockResolvedValue([
      {
        id: 'album-1',
        name: 'Beach Holiday',
        photoCount: 3,
        createdAt: '2026-05-01T10:00:00.000Z',
      },
    ])
    readAlbum.mockReturnValue(new Promise(() => {}))
    render(<App api={api} />)

    fireEvent.click(await screen.findByText('Beach Holiday'))

    expect(readAlbum).toHaveBeenCalledWith('album-1')
    expect(screen.getByRole('heading').textContent).toBe('Beach Holiday')
  })

  it('opens the photos that are in no album', () => {
    const { api, listAlbums, readAlbum } = aPageApi()
    listAlbums.mockReturnValue(new Promise(() => {}))
    readAlbum.mockReturnValue(new Promise(() => {}))
    render(<App api={api} />)

    fireEvent.click(screen.getByText('Photos not in an album'))

    expect(readAlbum).toHaveBeenCalledWith('no-album')
    expect(screen.getByRole('heading').textContent).toBe('Photos not in an album')
  })
})

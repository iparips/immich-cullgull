import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { App } from '../app'

describe('App', () => {
  afterEach(cleanup)

  it('shows an album once it is chosen', async () => {
    const { api, listAlbums, readAlbum } = aPageApi()
    listAlbums.mockResolvedValue([{ id: 'album-1', name: 'Beach Holiday', photoCount: 3 }])
    readAlbum.mockReturnValue(new Promise(() => {}))
    render(<App api={api} />)

    fireEvent.click(await screen.findByText('Beach Holiday'))

    expect(readAlbum).toHaveBeenCalledWith('album-1')
    expect(screen.getByRole('heading').textContent).toBe('Beach Holiday')
  })
})

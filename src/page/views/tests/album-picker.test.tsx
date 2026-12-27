import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { AlbumPicker } from '../album-picker'

describe('AlbumPicker', () => {
  afterEach(cleanup)

  it('lists albums with counts, and passes on the one chosen', async () => {
    const { api, listAlbums } = aPageApi()
    const album = { id: 'album-1', name: 'Beach Holiday', photoCount: 3 }
    listAlbums.mockResolvedValue([album])
    const onChoose = vi.fn()
    render(<AlbumPicker api={api} onChoose={onChoose} />)

    const button = await screen.findByRole('button')
    fireEvent.click(button)

    expect(button.textContent).toBe('Beach Holiday3')
    expect(onChoose).toHaveBeenCalledWith(album)
  })

  it('shows the message when albums cannot be read', async () => {
    const { api, listAlbums } = aPageApi()
    listAlbums.mockRejectedValue(new Error('Immich said no'))

    render(<AlbumPicker api={api} onChoose={vi.fn()} />)

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The albums could not be read. Immich said no',
    )
  })
})

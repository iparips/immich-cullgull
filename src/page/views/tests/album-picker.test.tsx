import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { AlbumPicker } from '../album-picker'

describe('AlbumPicker', () => {
  afterEach(cleanup)

  it('lists albums with counts, and passes on the one chosen', async () => {
    const { api, listAlbums } = aPageApi()
    const album = {
      id: 'album-1',
      name: 'Beach Holiday',
      photoCount: 3,
      createdAt: '2026-05-01T10:00:00.000Z',
    }
    listAlbums.mockResolvedValue([album])
    const onChoose = vi.fn()
    render(<AlbumPicker api={api} notice={null} onChoose={onChoose} />)

    const button = await screen.findByRole('button', { name: /Beach/ })
    fireEvent.click(button)

    expect(button.textContent).toBe('Beach Holiday3')
    expect(onChoose).toHaveBeenCalledWith(album)
  })

  describe('finding an album', () => {
    const getNames = () =>
      screen.queryAllByRole('listitem').map((item) => item.querySelector('span')?.textContent)

    beforeEach(async () => {
      const { api, listAlbums } = aPageApi()
      listAlbums.mockResolvedValue([
        { id: '1', name: 'Trip 10', photoCount: 5, createdAt: '2026-02-01T00:00:00.000Z' },
        { id: '2', name: 'beach', photoCount: 9, createdAt: '2026-03-01T00:00:00.000Z' },
        { id: '3', name: 'Trip 2', photoCount: 7, createdAt: '2026-01-01T00:00:00.000Z' },
      ])
      render(<AlbumPicker api={api} notice={null} onChoose={vi.fn()} />)
      await screen.findByText('beach')
    })

    it('lists the newest first until another order is chosen', () => {
      expect(getNames()).toEqual(['beach', 'Trip 10', 'Trip 2'])

      fireEvent.change(screen.getByLabelText('Sort albums'), { target: { value: 'name-a-z' } })

      expect(getNames()).toEqual(['beach', 'Trip 2', 'Trip 10'])
    })

    it('lists only names holding the text typed, whatever its case', () => {
      const filter = screen.getByLabelText('Filter albums by name')

      fireEvent.change(filter, { target: { value: ' TRIP ' } })
      expect(getNames()).toEqual(['Trip 10', 'Trip 2'])

      fireEvent.change(filter, { target: { value: 'nowhere' } })
      expect(screen.getByText('No albums to show')).toBeTruthy()
    })
  })

  it('shows the message when albums cannot be read', async () => {
    const { api, listAlbums } = aPageApi()
    listAlbums.mockRejectedValue(new Error('Immich said no'))

    render(<AlbumPicker api={api} notice={null} onChoose={vi.fn()} />)

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The albums could not be read. Immich said no',
    )
  })
})

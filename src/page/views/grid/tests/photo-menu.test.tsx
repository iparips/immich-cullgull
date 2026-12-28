import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { anAddableAlbum } from '../../../../testUtils/an-addable-album'
import { AlbumGrid } from '../album-grid'

const beach = anAddableAlbum({ id: 'beach', name: 'Beach' })

describe('AlbumGrid', () => {
  describe('right-clicking', () => {
    const session = aCullSession()

    const getPhoto = (id: string) => screen.getByAltText(`${id}.jpg`)
    const select = (...ids: string[]) => ids.forEach((id) => fireEvent.click(getPhoto(id)))
    const getIds = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].map(({ dataset }) => dataset.photoId)
    const getSelectedIds = () => getIds('[aria-selected="true"]')
    const getFocusedIds = () => getIds('[aria-current="true"]')

    beforeEach(() => {
      vi.clearAllMocks()
      const { api, listAddableAlbums } = aPageApi()
      listAddableAlbums.mockResolvedValue({ albums: [beach], recentAlbumIds: [] })
      render(<AlbumGrid {...albumGridProps()} {...{ session, api }} />)
    })

    afterEach(cleanup)

    it.each([
      ['image', () => getPhoto('a')],
      ['name', () => screen.getByText('a.jpg')],
      ['button', () => screen.getAllByText('Cull')[0]],
    ])("opens the menu in place of the browser's on a photo's %s", (_, getTargetFn) => {
      const isLeftToBrowser = fireEvent.contextMenu(getTargetFn(), { clientX: 30, clientY: 40 })

      expect(isLeftToBrowser).toBe(false)
      const dialog = screen.getByRole('dialog')
      expect(dialog.style.getPropertyValue('--pointer-x')).toBe('30px')
      expect(dialog.style.getPropertyValue('--pointer-y')).toBe('40px')
    })

    it("leaves the browser's menu alone between photos", () => {
      const grid = document.querySelector('.grid') as HTMLElement

      expect(fireEvent.contextMenu(grid)).toBe(true)
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('acts on every selected photo when one of them is clicked', () => {
      select('a', 'b')

      fireEvent.contextMenu(getPhoto('a'))

      expect(screen.getByText('Albums of 2 photos')).toBeTruthy()
    })

    it('acts on a photo outside the selection alone, and moves neither it nor the focus', () => {
      select('a', 'b')

      fireEvent.contextMenu(getPhoto('c'))

      expect(screen.getByText('Albums of 1 photo')).toBeTruthy()
      expect(getSelectedIds()).toEqual(['a', 'b'])
      expect(getFocusedIds()).toEqual(['b'])
    })

    it('adds the photos to the album chosen, and keeps the selection', async () => {
      select('a', 'b')
      fireEvent.contextMenu(getPhoto('a'))

      fireEvent.click(await screen.findByText('Beach'))

      expect(vi.mocked(session.addToAlbum).mock.calls).toEqual([[['a', 'b'], beach]])
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(getSelectedIds()).toEqual(['a', 'b'])
    })

    it('leaves the selection and the focus as they were when the menu is closed', () => {
      select('a', 'b')
      fireEvent.contextMenu(getPhoto('c'))

      fireEvent.mouseDown(screen.getByRole('dialog'))

      expect(screen.queryByRole('dialog')).toBeNull()
      expect(getSelectedIds()).toEqual(['a', 'b'])
      expect(getFocusedIds()).toEqual(['b'])
    })
  })
})

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../../testUtils/a-page-api'
import { anAddableAlbum } from '../../../../../testUtils/an-addable-album'
import { AlbumMenuTarget } from '../../../../hooks/grid/album-menu/album-menu-target'
import { AlbumMenu } from '../album-menu'

const beach = anAddableAlbum({ id: 'beach', name: 'Beach' })
const albums = [
  anAddableAlbum({ id: 'prints', name: 'Prints' }),
  beach,
  anAddableAlbum({ id: 'recipes', name: 'Recipes' }),
]

describe('AlbumMenu', () => {
  const session = aCullSession()
  const onClose = vi.fn()
  let fake: ReturnType<typeof aPageApi>

  const renderMenu = () =>
    render(
      <AlbumMenu
        {...{ api: fake.api, session, onClose }}
        openAlbumId="album-1"
        target={new AlbumMenuTarget(['a', 'b'], 10, 20)}
      />,
    )
  const renderWithAlbums = async () => {
    const menu = renderMenu()
    await screen.findByText('Beach')
    return menu
  }
  const getDialog = () => screen.getByRole<HTMLDialogElement>('dialog')
  const getAlbumNames = () =>
    [...document.querySelectorAll('li button')].map(({ textContent }) => textContent)
  const search = (value: string) =>
    fireEvent.change(screen.getByLabelText('Find an album'), { target: { value } })

  beforeEach(() => {
    vi.clearAllMocks()
    fake = aPageApi()
    fake.listAddableAlbums.mockResolvedValue({ albums, lastAlbumId: 'beach' })
  })

  afterEach(cleanup)

  it('opens at the pointer, and says how many photos it adds', async () => {
    await renderWithAlbums()

    expect(getDialog().open).toBe(true)
    expect(screen.getByText('Add 2 photos')).toBeTruthy()
    expect(getDialog().style.getPropertyValue('--pointer-x')).toBe('10px')
    expect(getDialog().style.getPropertyValue('--pointer-y')).toBe('20px')
  })

  it('says that the albums are being read', () => {
    fake.listAddableAlbums.mockReturnValue(new Promise(() => {}))

    renderMenu()

    expect(screen.getByText('Reading albums')).toBeTruthy()
  })

  it('gives the reason when the albums cannot be read', async () => {
    fake.listAddableAlbums.mockRejectedValue(new Error('Immich said no'))

    renderMenu()

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The albums could not be read. Immich said no',
    )
    expect(screen.queryByText('Reading albums')).toBeNull()
  })

  it('lists the top album, then the others', async () => {
    await renderWithAlbums()

    expect(getAlbumNames()).toEqual(['Beach', 'Recipes', 'Prints'])
    expect(document.querySelector('.top-album')?.textContent).toBe('Beach')
  })

  it('narrows the albums to those holding the text typed', async () => {
    await renderWithAlbums()

    search('pri')

    expect(getAlbumNames()).toEqual(['Prints'])
  })

  it('says that there are none when nothing matches', async () => {
    await renderWithAlbums()

    search('nowhere')

    expect(screen.getByText('No albums to show')).toBeTruthy()
  })

  it('adds the photos to the album clicked, and closes', async () => {
    await renderWithAlbums()

    fireEvent.click(screen.getByText('Beach'))

    expect(vi.mocked(session.addToAlbum).mock.calls).toEqual([[['a', 'b'], beach]])
    expect(onClose).toHaveBeenCalledOnce()
  })

  it.each([
    ['the browser closes it, as on Escape', () => getDialog().close()],
    ['the press is outside its content', () => fireEvent.mouseDown(getDialog())],
  ])('closes and adds nothing when %s', async (_, actFn) => {
    await renderWithAlbums()

    actFn()

    expect(onClose).toHaveBeenCalledOnce()
    expect(session.addToAlbum).not.toHaveBeenCalled()
  })

  it('stays open when the press is inside its content', async () => {
    await renderWithAlbums()

    fireEvent.mouseDown(screen.getByText('Add 2 photos'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps keys from the page behind it until it is gone', async () => {
    const onKeyDown = vi.fn()
    window.addEventListener('keydown', onKeyDown)
    const { unmount } = await renderWithAlbums()

    fireEvent.keyDown(document.body, { key: 'x' })
    fireEvent.keyDown(screen.getByText('Beach'), { key: 'x' })
    expect(onKeyDown).not.toHaveBeenCalled()

    unmount()
    fireEvent.keyDown(document.body, { key: 'x' })
    expect(onKeyDown).toHaveBeenCalledOnce()
    window.removeEventListener('keydown', onKeyDown)
  })
})

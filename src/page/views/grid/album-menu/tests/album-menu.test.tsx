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
        openAlbum={{ id: 'album-1', name: 'Holiday' }}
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
  const getNewAlbumButton = () => screen.queryByRole('button', { name: 'New album' })
  const getNameField = () => screen.getByLabelText<HTMLInputElement>('Name of the new album')
  const submitName = (value: string) => {
    fireEvent.click(screen.getByText('New album'))
    fireEvent.change(getNameField(), { target: { value } })
    fireEvent.submit(getNameField())
  }
  const search = (value: string) =>
    fireEvent.change(screen.getByLabelText('Find an album'), { target: { value } })

  beforeEach(() => {
    vi.clearAllMocks()
    fake = aPageApi()
    fake.listAddableAlbums.mockResolvedValue({ albums, recentAlbumIds: ['beach', 'recipes'] })
  })

  afterEach(cleanup)

  it('opens at the pointer, and says how many photos it is for', async () => {
    await renderWithAlbums()

    expect(getDialog().open).toBe(true)
    expect(screen.getByText('Albums of 2 photos')).toBeTruthy()
    expect(getDialog().style.getPropertyValue('--pointer-x')).toBe('10px')
    expect(getDialog().style.getPropertyValue('--pointer-y')).toBe('20px')
  })

  it('puts the focus in the search bar when it opens', async () => {
    await renderWithAlbums()

    expect(document.activeElement).toBe(screen.getByLabelText('Find an album'))
  })

  it('says that the albums are being read, and offers a new one', () => {
    fake.listAddableAlbums.mockReturnValue(new Promise(() => {}))

    renderMenu()

    expect(screen.getByText('Reading albums')).toBeTruthy()
    expect(getNewAlbumButton()).toBeTruthy()
  })

  it('gives the reason when the albums cannot be read, and offers a new one', async () => {
    fake.listAddableAlbums.mockRejectedValue(new Error('Immich said no'))

    renderMenu()

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The albums could not be read. Immich said no',
    )
    expect(screen.queryByText('Reading albums')).toBeNull()
    expect(getNewAlbumButton()).toBeTruthy()
  })

  it('lists the recent albums, then the others', async () => {
    await renderWithAlbums()

    expect(getAlbumNames()).toEqual(['Beach', 'Recipes', 'Prints'])
    expect(document.querySelectorAll('.top-albums li')).toHaveLength(2)
  })

  it('narrows the albums to those holding the text typed', async () => {
    await renderWithAlbums()

    search('pri')

    expect(getAlbumNames()).toEqual(['Prints'])
  })

  it('says that there are none when nothing matches, and offers a new one', async () => {
    await renderWithAlbums()

    search('nowhere')

    expect(screen.getByText('No albums to show')).toBeTruthy()
    expect(getNewAlbumButton()).toBeTruthy()
  })

  it('adds the photos to the album clicked, and closes', async () => {
    await renderWithAlbums()

    fireEvent.click(screen.getByText('Beach'))

    expect(vi.mocked(session.addToAlbum).mock.calls).toEqual([[['a', 'b'], beach]])
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('asks for a name, starting with the text searched for, from "New album"', async () => {
    await renderWithAlbums()
    search('Mountains')

    fireEvent.click(screen.getByText('New album'))

    expect(getNameField().value).toBe('Mountains')
    expect(document.activeElement).toBe(getNameField())
    expect(screen.queryByLabelText('Find an album')).toBeNull()
  })

  it('makes an album under the trimmed name, and closes', async () => {
    await renderWithAlbums()

    submitName('  Mountains ')

    expect(vi.mocked(session.addToNewAlbum).mock.calls).toEqual([[['a', 'b'], 'Mountains']])
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('makes no album and stays open when the name is blank', async () => {
    await renderWithAlbums()

    submitName('  ')

    expect(screen.getByText<HTMLButtonElement>('Create').disabled).toBe(true)
    expect(session.addToNewAlbum).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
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

    fireEvent.mouseDown(screen.getByText('Albums of 2 photos'))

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

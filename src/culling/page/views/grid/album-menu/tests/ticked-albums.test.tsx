import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../../testUtils/a-page-api'
import { anAddableAlbum } from '../../../../../testUtils/an-addable-album'
import { AlbumMenuTarget } from '../../../../hooks/grid/album-menu/album-menu-target'
import type { CullSession } from '../../../../session/cull-session'
import { AlbumMenu } from '../album-menu'

const HOLIDAY = { id: 'album-1', name: 'Holiday' }
const BEACH = { id: 'beach', name: 'Beach' }
const addable = [HOLIDAY, BEACH, { id: 'prints', name: 'Prints' }].map(anAddableAlbum)

describe('TickedAlbums', () => {
  const onClose = vi.fn()
  const removeFromAlbum = vi.fn<CullSession['removeFromAlbum']>()
  const putBackInAlbum = vi.fn<CullSession['putBackInAlbum']>()
  let fake: ReturnType<typeof aPageApi>
  let rerender: (ui: React.ReactNode) => void

  const buildMenu = (fields: Partial<CullSession>, photoIds: string[]) => {
    const session = aCullSession({ removeFromAlbum, putBackInAlbum, ...fields })
    const target = new AlbumMenuTarget(photoIds, 10, 20)
    return <AlbumMenu {...{ api: fake.api, session, onClose, target }} openAlbum={HOLIDAY} />
  }
  const target = ['a', 'b']
  const show = async (fields: Partial<CullSession>, photoIds = target) => {
    ;({ rerender } = render(buildMenu(fields, photoIds)))
    await act(() => Promise.resolve())
  }
  const showAgain = (fields: Partial<CullSession>, photoIds = target) =>
    act(() => {
      rerender(buildMenu(fields, photoIds))
      return Promise.resolve()
    })
  const getBox = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name })
  const getTicks = () =>
    screen
      .getAllByRole<HTMLInputElement>('checkbox')
      .map((box) => [box.labels?.[0].textContent, box.checked])
  const getOffered = () =>
    [...document.querySelectorAll('.album-menu-list button')].map(({ textContent }) => textContent)
  const press = (name: string) =>
    act(() => {
      fireEvent.click(getBox(name))
      return Promise.resolve()
    })

  beforeEach(() => {
    vi.clearAllMocks()
    removeFromAlbum.mockResolvedValue([])
    fake = aPageApi()
    fake.listAddableAlbums.mockResolvedValue({ albums: addable, recentAlbumIds: [] })
  })

  afterEach(cleanup)

  describe('for photos in the open album and in Beach', () => {
    const otherAlbums = { a: [BEACH], b: [BEACH] }

    it('shows both ticked, and offers neither to add to', async () => {
      await show({ otherAlbums })

      expect(getTicks()).toEqual([
        ['Holiday', true],
        ['Beach', true],
      ])
      expect(getOffered()).toEqual(['Prints'])
    })

    it('takes the photos out when it is unticked, and stays open', async () => {
      await show({ otherAlbums })

      await press('Beach')

      expect(removeFromAlbum.mock.calls).toEqual([[['a', 'b'], BEACH]])
      expect(onClose).not.toHaveBeenCalled()
    })

    it('keeps the row, its focus and its place out of the list to add to', async () => {
      removeFromAlbum.mockResolvedValue(['a', 'b'])
      await show({ otherAlbums })
      const box = getBox('Beach')
      box.focus()

      await press('Beach')
      await showAgain({ otherAlbums: {} })

      expect(getTicks()).toEqual([
        ['Holiday', true],
        ['Beach', false],
      ])
      expect(document.activeElement).toBe(box)
      expect(getOffered()).toEqual(['Prints'])
    })
  })

  it('keeps the row when the photos have left before the menu hears which came out', async () => {
    removeFromAlbum.mockReturnValue(new Promise(() => {}))
    await show({ otherAlbums: { a: [BEACH], b: [BEACH] } })

    await press('Beach')
    await showAgain({ otherAlbums: {} })

    expect(getBox('Beach').checked).toBe(false)
  })

  it('puts back what both removals took out when Immich refused some of the first', async () => {
    await show({ otherAlbums: { a: [BEACH], b: [BEACH] } })
    removeFromAlbum.mockResolvedValueOnce(['a']).mockResolvedValueOnce(['b'])

    await press('Beach')
    await showAgain({ otherAlbums: { b: [BEACH] } })
    await press('Beach, 1 of 2')
    await showAgain({ otherAlbums: {} })
    await press('Beach')

    expect(putBackInAlbum.mock.calls).toEqual([[['a', 'b'], BEACH]])
  })

  it('stays open, with the open album unticked, once its photos have left the grid', async () => {
    removeFromAlbum.mockResolvedValue(['a', 'b'])
    await show({})

    await press('Holiday')
    await showAgain({ state: aCullState({ photos: [] }) })

    expect(getTicks()).toEqual([['Holiday', false]])
  })

  describe('for photos of which one is in Beach', () => {
    const otherAlbums = { a: [BEACH] }

    it('sends that one alone when Beach is unticked', async () => {
      await show({ otherAlbums })

      await press('Beach, 1 of 2')

      expect(removeFromAlbum.mock.calls).toEqual([[['a'], BEACH]])
    })

    it('still offers Beach to add to', async () => {
      await show({ otherAlbums })

      expect(getOffered()).toContain('Beach')
    })
  })

  it('ignores a press on an album with a change under way, in both lists', async () => {
    const changingAlbums = new Map([['beach', 'adding']] as const)
    const session = { otherAlbums: { a: [BEACH] }, changingAlbums, addToAlbum: vi.fn() }
    await show(session)

    await press('Beach, 1 of 2')
    fireEvent.click(screen.getByRole('button', { name: 'Beach' }))

    expect(removeFromAlbum).not.toHaveBeenCalled()
    expect(session.addToAlbum).not.toHaveBeenCalled()
  })

  it('dims an album with a change under way in both lists, and can still focus it', async () => {
    const changingAlbums = new Map([['beach', 'adding']] as const)
    await show({ otherAlbums: { a: [BEACH] }, changingAlbums })

    const controls = [getBox('Beach, 1 of 2'), screen.getByRole('button', { name: 'Beach' })]

    expect(controls.map((control) => control.getAttribute('aria-disabled'))).toEqual([
      'true',
      'true',
    ])
    expect(getBox('Beach, 1 of 2').disabled).toBe(false)
  })

  it('disables an album the user may only view, and says why', async () => {
    await show({ otherAlbums: { a: [{ id: 'trips', name: 'Trips' }] } }, ['a'])

    expect(getBox('Trips').disabled).toBe(true)
    expect(getBox('Trips').labels?.[0].title).toBe('You may only view this album')
  })

  it('ignores a press while the albums to add to are being read', async () => {
    fake.listAddableAlbums.mockReturnValue(new Promise(() => {}))
    await show({})

    await press('Holiday')

    expect(removeFromAlbum).not.toHaveBeenCalled()
  })

  it('still takes photos out when the albums to add to could not be read', async () => {
    fake.listAddableAlbums.mockRejectedValue(new Error('Immich said no'))
    await show({})

    await press('Holiday')

    expect(removeFromAlbum).toHaveBeenCalledOnce()
  })

  it.each<[string, Partial<CullSession>, string[]]>([
    ['Reading the other albums', { otherAlbums: null }, ['a']],
    [
      'The other albums could not be read. Reload the page.',
      { otherAlbums: null, hasOtherAlbumsFailed: true },
      ['a'],
    ],
    ['In no album', {}, ['gone']],
  ])('says "%s"', async (text, fields, photoIds) => {
    await show(fields, photoIds)

    expect(screen.getByText(text)).toBeTruthy()
  })

  it("shows the session's message only once this menu has changed something", async () => {
    await show({ message: '1 photo culled.' })
    expect(screen.queryByRole('alert')).toBeNull()

    await press('Holiday')
    await showAgain({ message: '2 photos taken out of "Holiday".' })

    expect(screen.getByRole('alert').textContent).toBe('2 photos taken out of "Holiday".')
  })

  it('leaves the ticked albums alone when text is typed in the search bar', async () => {
    await show({ otherAlbums: { a: [BEACH], b: [BEACH] } })

    fireEvent.change(screen.getByLabelText('Find an album'), { target: { value: 'pri' } })

    expect(getTicks()).toHaveLength(2)
  })
})

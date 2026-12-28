import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CullSession } from '../../../session/cull-session'
import type { Photo } from '../../../../wire/models/photo'
import { PhotoView } from '../photo-view'

const photos = [
  aPhoto({ id: 'a' }),
  aPhoto({ id: 'b', isFavourite: true }),
  aPhoto({ id: 'c', isVideo: true }),
]
const groups = [aGroup({ photoIds: ['x', 'y'] }), aGroup({ photoIds: ['a', 'b'] })]
const press = (key: string) => fireEvent.keyDown(document.body, { key })

describe('PhotoView', () => {
  const [onShow, onCompare, onClose, onArchived] = [vi.fn(), vi.fn(), vi.fn(), vi.fn()]
  const screens = { onShow, onCompare, onClose, onArchived }
  let downloadFullSize: ReturnType<typeof aPageApi>['downloadFullSize']

  const renderPhoto = (
    index: number,
    fields: Partial<CullSession> = {},
    listed: Photo[] = photos,
  ) => {
    const fake = aPageApi()
    downloadFullSize = fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    const session = aCullSession({ state: aCullState({ photos, groups }), ...fields })
    const photo = photos[index]
    render(<PhotoView api={fake.api} {...{ session, photo, listed, ...screens }} />)
    return session
  }

  beforeEach(() => {
    vi.clearAllMocks()
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  describe('moving between photos', () => {
    it.each([
      ['ArrowLeft', () => press('ArrowLeft'), 'a'],
      ['ArrowRight', () => press('ArrowRight'), 'c'],
      ['the previous button', () => fireEvent.click(screen.getByText('Previous (←)')), 'a'],
      ['the next button', () => fireEvent.click(screen.getByText('Next (→)')), 'c'],
    ])('shows the neighbour with %s', (_, actFn, id) => {
      renderPhoto(1)

      actFn()

      expect(onShow.mock.calls).toEqual([[id]])
    })

    it('moves through the listed photos alone, and counts them', () => {
      renderPhoto(0, {}, [photos[0], photos[2]])

      press('ArrowRight')

      expect(onShow.mock.calls).toEqual([['c']])
      expect(screen.getByText('1 of 2')).toBeTruthy()
    })

    it('stops at the first photo', () => {
      renderPhoto(0)

      press('ArrowLeft')

      expect(onShow).not.toHaveBeenCalled()
      expect(screen.getByText<HTMLButtonElement>('Previous (←)').disabled).toBe(true)
    })
  })

  describe('the group', () => {
    it.each([
      ['its button', () => fireEvent.click(screen.getByText('Open group 2, 2 photos (Enter)'))],
      ['Enter', () => press('Enter')],
    ])('is selected and opened with %s', (_, actFn) => {
      const session = renderPhoto(0)

      actFn()

      const changeFn = vi.mocked(session.update).mock.lastCall?.[0]
      expect(changeFn?.(session.state).currentIndex).toBe(1)
      expect(onCompare.mock.calls).toEqual([[['a', 'b']]])
    })

    it('is said to be missing, and Enter does nothing, when the photo has none', () => {
      renderPhoto(2)

      press('Enter')

      expect(screen.getByText('Not in a group')).toBeTruthy()
      expect(onCompare).not.toHaveBeenCalled()
    })

    it('does not open while photos are being trashed', () => {
      renderPhoto(0, { isMoving: true })

      press('Enter')

      expect(onCompare).not.toHaveBeenCalled()
    })
  })

  describe('marking', () => {
    it('has its sections in order, and no button that marks under the photo', () => {
      renderPhoto(0)

      const sections = [...document.querySelectorAll<HTMLElement>('.control-section')]
      expect(sections.map(({ dataset }) => dataset.kind)).toEqual(['Plan', 'Commit', 'Undo'])
      expect(document.querySelectorAll('.tile [data-action]')).toHaveLength(0)
    })

    it('marks the photo from the menu and with the keys', () => {
      const session = renderPhoto(0)

      fireEvent.click(screen.getByText('Pick (P)'))
      fireEvent.click(screen.getByText('Cull (X)'))
      press('p')
      press('x')

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([
        ['a', 'picked'],
        ['a', 'culled'],
        ['a', 'picked'],
      ])
      expect(vi.mocked(session.cull).mock.calls).toEqual([[['a']]])
    })

    it('undoes with Z', () => {
      const session = renderPhoto(0)

      press('z')

      expect(session.undo).toHaveBeenCalledOnce()
    })

    it.each([
      ['Pick (P)', { pickedIds: ['a'] }],
      ['Cull (X)', { culledIds: ['a'] }],
    ])('shows "%s" alone pressed for %j', (label, marks) => {
      renderPhoto(0, { state: aCullState({ photos, ...marks }) })

      const pressed = [...document.querySelectorAll('[aria-pressed="true"]')]
      expect(pressed.map(({ textContent }) => textContent)).toEqual([label])
    })

    it('changes the favourite with F and from the menu, which shows it pressed', () => {
      const favourite = { ...photos[0], isFavourite: true }
      const session = aCullSession({ state: aCullState({ photos: [favourite] }) })
      const { api, downloadFullSize: download } = aPageApi()
      download.mockReturnValue(new Promise(() => {}))
      const props = { api, session, photo: favourite, listed: [favourite] }
      render(<PhotoView {...props} {...screens} />)
      const button = screen.getByText('Favourite (F)')

      fireEvent.click(button)
      press('f')

      expect(button.getAttribute('aria-pressed')).toBe('true')
      expect(vi.mocked(session.toggleFavourite).mock.calls).toEqual([['a'], ['a']])
    })

    it('takes the cull off with U, and dims a photo that is culled', () => {
      const session = renderPhoto(0, { state: aCullState({ photos, culledIds: ['a'] }) })

      press('u')

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([['a', 'culled']])
      expect(document.querySelector('.tile')?.className).toBe('tile culled')
    })
  })

  describe('archiving', () => {
    it.each([
      ['the next photo', 0, photos, 'b'],
      ['the previous photo when it is the last', 2, photos, 'b'],
      ['the grid when it is the only one', 0, [photos[0]], null],
    ])('archives with Shift+A, then asks for %s', async (_, index, listed, nextId) => {
      const session = renderPhoto(index, {}, listed)

      fireEvent.keyDown(document.body, { key: 'A', shiftKey: true })

      await expect.poll(() => onArchived.mock.calls).toEqual([[nextId]])
      expect(vi.mocked(session.archivePhotos).mock.calls).toEqual([[[photos[index].id]]])
    })

    it('stays at the photo when it was not archived', async () => {
      const archivePhotos = vi.fn(() => Promise.resolve(false))
      renderPhoto(0, { archivePhotos })

      fireEvent.click(screen.getByText('Archive (Shift+A)'))
      await archivePhotos.mock.results[0].value

      expect(onArchived).not.toHaveBeenCalled()
    })

    it('says that a photo was marked to archive', () => {
      renderPhoto(0, { state: aCullState({ photos, toArchiveIds: ['a'] }) })

      expect(screen.getByText('To archive')).toBeTruthy()
    })
  })

  it('goes back to the grid with Escape and from its button', () => {
    renderPhoto(0)

    press('Escape')
    fireEvent.click(screen.getByText('Back to the grid (Esc)'))

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['from its button', () => fireEvent.click(screen.getByText('Shortcuts (?)'))],
    ['with ?', () => press('?')],
  ])('lists its shortcuts %s', (_, actFn) => {
    renderPhoto(0)

    actFn()

    expect(screen.getByRole('dialog').textContent).toContain('Open its group')
  })

  it('marks a favourite with a star, and no other photo', () => {
    renderPhoto(1)
    expect(screen.queryByLabelText('Favourite')).toBeTruthy()
    cleanup()

    renderPhoto(0)
    expect(screen.queryByLabelText('Favourite')).toBeNull()
  })

  it('downloads full size for a photo, and not for a video', async () => {
    renderPhoto(0)
    await vi.waitFor(() => expect(downloadFullSize).toHaveBeenCalledOnce())
    cleanup()

    renderPhoto(2)
    await Promise.resolve()
    expect(downloadFullSize).not.toHaveBeenCalled()
  })
})

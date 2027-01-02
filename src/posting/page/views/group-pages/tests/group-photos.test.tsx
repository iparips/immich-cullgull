import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aGroupingAnswer, aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import { anAlbumView, renderPosts } from './render-posts'

const aView = (ids: string) => {
  const photos = [...ids].map((id) => aPhotoView({ assetId: id, fileName: id, preparedKey: id }))
  const groups = [aGroupView({ postId: 12, photos })]
  return anAlbumView({ limits: aServerLimits({ maxPhotos: 2 }), groups })
}

describe('GroupPhotos', () => {
  const renderPhotos = async (ids = 'abc') => {
    const fake = renderPosts(aView(ids), '#/groups/12')
    await screen.findByRole('img', { name: 'a' })
    return fake
  }
  const readOrder = () => screen.getAllByRole('img').map((image) => image.getAttribute('alt'))
  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const getHandle = (position: number) =>
    screen.getByRole<HTMLButtonElement>('button', { name: `Move photo ${position}` })
  const dragOver = (name: string) => fireEvent.pointerMove(screen.getByRole('img', { name }))

  afterEach(cleanup)

  it('has handles only while the user reorders', async () => {
    await renderPhotos()
    expect(screen.queryAllByRole('button', { name: /^Move photo/ })).toEqual([])

    press('Reorder')

    expect(screen.getAllByRole('button', { name: /^Move photo/ })).toHaveLength(3)
    expect(screen.queryByRole('button', { name: 'Reorder' })).toBeNull()
  })

  it('offers no reordering when the group has one photo', async () => {
    await renderPhotos('a')

    expect(screen.queryByRole('button', { name: 'Reorder' })).toBeNull()
  })

  it('moves a photo as it is dragged, until it is let go', async () => {
    const fake = await renderPhotos()
    press('Reorder')

    fireEvent.pointerDown(getHandle(1))
    dragOver('c')
    expect(readOrder()).toEqual(['b', 'c', 'a'])
    dragOver('b')
    fireEvent.pointerUp(window)
    dragOver('c')

    expect(readOrder()).toEqual(['a', 'b', 'c'])
    expect(fake.saveOrder).not.toHaveBeenCalled()
  })

  it('marks the photos that will not be sent by the new order', async () => {
    await renderPhotos()
    press('Reorder')

    fireEvent.keyDown(getHandle(3), { key: 'ArrowLeft' })

    const sent = screen.getAllByRole('img').map((image) => image.closest('li')?.dataset.sent)
    expect([readOrder(), sent]).toEqual([
      ['a', 'c', 'b'],
      ['true', 'true', 'false'],
    ])
  })

  it('saves the order, shows what the server answers and puts the handles away', async () => {
    const fake = await renderPhotos()
    fake.saveOrder.mockResolvedValue(aView('bac'))
    press('Reorder')
    fireEvent.keyDown(getHandle(1), { key: 'ArrowRight' })

    press('Save order')
    expect(getHandle(1).disabled).toBe(true)

    await screen.findByRole('button', { name: 'Reorder' })
    expect(fake.saveOrder).toHaveBeenCalledWith(12, ['b', 'a', 'c'])
    expect(readOrder()).toEqual(['b', 'a', 'c'])
    expect(screen.getByRole('img', { name: 'b' }).getAttribute('src')).toContain('?position=1')
  })

  it('says why and keeps the order on the page when it was not saved', async () => {
    const fake = await renderPhotos()
    fake.saveOrder.mockRejectedValue(new Error('Something went wrong.'))
    press('Reorder')
    fireEvent.keyDown(getHandle(1), { key: 'ArrowRight' })

    press('Save order')

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('The order was not saved. Something went wrong.')
    expect(readOrder()).toEqual(['b', 'a', 'c'])
    expect(screen.getByRole('button', { name: 'Save order' })).toBeDefined()
  })

  it('saves nothing when no photo moved', async () => {
    const fake = await renderPhotos()
    press('Reorder')

    press('Save order')

    await screen.findByRole('button', { name: 'Reorder' })
    expect(fake.saveOrder).not.toHaveBeenCalled()
  })

  describe('selecting', () => {
    const getPick = (position: number) =>
      screen.getByRole('button', { name: `Select photo ${position}` })
    const readPicked = () =>
      screen
        .getAllByRole('button', { name: /^Select photo/, pressed: true })
        .map((button) => button.getAttribute('aria-label'))
    const queryPicked = () => screen.queryAllByRole('button', { pressed: true })
    const getTakeOut = () =>
      screen.getByRole<HTMLButtonElement>('button', { name: 'Take out of the group U' })
    const pressKey = (key: string, target: Element | Window = window) =>
      fireEvent.keyDown(target, { key })

    it('takes the clicked photo out from U', async () => {
      const fake = await renderPhotos()
      expect(getTakeOut().disabled).toBe(true)
      fake.takeOut.mockResolvedValue(aGroupingAnswer({ view: aView('ac'), changedIds: ['b'] }))

      fireEvent.click(getPick(2))
      expect(screen.getByText('3 photos, 1 selected', { exact: false })).toBeDefined()
      pressKey('u')

      expect(fake.takeOut).toHaveBeenCalledWith(12, ['b'])
      expect(getTakeOut().disabled).toBe(true)
      await screen.findByText(/^1 photo taken out of /)
      expect(readOrder()).toEqual(['a', 'c'])
      expect(queryPicked()).toEqual([])
    })

    it('takes out the range that Shift and a click selected', async () => {
      const fake = await renderPhotos()
      fireEvent.click(getPick(1))

      fireEvent.click(getPick(3), { shiftKey: true })
      fireEvent.click(getTakeOut())

      expect(fake.takeOut).toHaveBeenCalledWith(12, ['a', 'b', 'c'])
      await screen.findByRole('button', { name: 'Refresh' })
    })

    it('takes nothing out from a u typed in the caption, or with none selected', async () => {
      const fake = await renderPhotos()
      pressKey('u')
      fireEvent.click(getPick(1))

      pressKey('u', screen.getByLabelText('Caption'))

      expect(fake.takeOut).not.toHaveBeenCalled()
      expect(readPicked()).toEqual(['Select photo 1'])
    })

    it('cannot take a photo out while the album is read again', async () => {
      const fake = await renderPhotos()
      fake.refresh.mockReturnValue(new Promise(() => {}))
      fireEvent.click(getPick(1))

      press('Refresh')

      expect(getTakeOut().disabled).toBe(true)
    })

    it('cannot read the album again while a photo is taken out', async () => {
      const fake = await renderPhotos()
      fake.takeOut.mockReturnValue(new Promise(() => {}))
      fireEvent.click(getPick(1))

      pressKey('u')

      const refresh = screen.getByRole<HTMLButtonElement>('button', { name: 'Refresh' })
      expect(refresh.disabled).toBe(true)
    })

    it('clears the selection from Escape', async () => {
      await renderPhotos()
      fireEvent.click(getPick(1))

      pressKey('Escape')

      expect(queryPicked()).toEqual([])
    })

    it('selects nothing while the user reorders, and forgets what was selected', async () => {
      await renderPhotos()
      fireEvent.click(getPick(1))

      press('Reorder')
      expect(screen.queryByRole('button', { name: /^Select photo/ })).toBeNull()
      press('Save order')

      await screen.findByRole('button', { name: 'Reorder' })
      expect(queryPicked()).toEqual([])
    })

    it('says that the text is kept when the last photo was taken out', async () => {
      const fake = await renderPhotos('a')
      fake.takeOut.mockResolvedValue(aGroupingAnswer({ view: anAlbumView(), changedIds: ['a'] }))
      fireEvent.click(getPick(1))

      pressKey('u')

      await screen.findByText(
        'This group has no photo in the album. Its text is kept, and comes back when a photo gets its tag again.',
      )
    })

    it('undoes the latest grouping from Z', async () => {
      const view = aView('abc')
      const fake = renderPosts({ ...view, loosePhotos: [aPhoto({ id: 'd' })] }, '#/ungrouped')
      fake.addPhotos.mockResolvedValue(aGroupingAnswer({ view: aView('abcd'), changedIds: ['d'] }))
      fireEvent.contextMenu(await screen.findByRole('img'))
      fireEvent.click(screen.getByRole('button', { name: /^Add to/ }))
      await screen.findByRole('status')
      act(() => {
        window.history.replaceState(null, '', '/#/groups/12')
        window.dispatchEvent(new Event('hashchange'))
      })

      pressKey('z')

      expect(fake.undoGrouping).toHaveBeenCalledWith(12, ['d'])
      await screen.findByRole('button', { name: 'Refresh' })
    })
  })
})

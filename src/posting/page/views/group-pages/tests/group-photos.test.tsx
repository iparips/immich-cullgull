import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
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
})

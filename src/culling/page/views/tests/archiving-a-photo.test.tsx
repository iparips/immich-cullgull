import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { renderAlbum } from '../../../testUtils/render-album'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import type { MoveOutcome } from '../../../wire/models/move-outcome'

const album = { id: 'album-1', name: 'Beach Holiday', photoCount: 3 }
const archivedA = { trashedIds: [], archivedIds: ['a'], keptIds: [], failure: null }

describe('AlbumView, archiving the open photo', () => {
  let fake: ReturnType<typeof aPageApi>

  const press = (key: string) => fireEvent.keyDown(document.body, { key, shiftKey: key === 'A' })
  const getShownNames = () =>
    [...document.querySelectorAll<HTMLImageElement>('.tile img')].map(({ alt }) => alt)
  const openFirst = async (ids: string[], view = '') => {
    const photos = ids.map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
    const marks = { pickedIds: [], culledIds: [], lookedAtIds: [] }
    fake.readAlbum.mockResolvedValue({
      photos,
      ...marks,
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    renderAlbum(fake, album, view)
    fireEvent.doubleClick(await screen.findByAltText('a.jpg'))
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({})
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    fake.archive.mockResolvedValue(archivedA)
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the next photo', async () => {
    await openFirst(['a', 'b', 'c'])

    press('A')

    await expect.poll(getShownNames).toEqual(['b.jpg'])
  })

  it('skips a photo that went at the same time', async () => {
    fake.archive.mockResolvedValue({ ...archivedA, archivedIds: ['a', 'b'] })
    await openFirst(['a', 'b', 'c'])

    press('A')

    await expect.poll(getShownNames).toEqual(['c.jpg'])
  })

  it('shows the photo before it when it was the last', async () => {
    fake.archive.mockResolvedValue({ ...archivedA, archivedIds: ['c'] })
    await openFirst(['a', 'b', 'c'])
    press('ArrowRight')
    press('ArrowRight')

    press('A')

    await expect.poll(getShownNames).toEqual(['b.jpg'])
  })

  it('shows the photo after it when the filter hides it by now', async () => {
    fake.setMark.mockResolvedValue()
    fake.archive.mockResolvedValue({ ...archivedA, archivedIds: ['b'] })
    await openFirst(['a', 'b', 'c'], '?show=unpicked')
    press('ArrowRight')
    fireEvent.keyDown(document.body, { key: 'p' })
    await waitFor(() =>
      expect(screen.getByText<HTMLButtonElement>('Archive (Shift+A)').disabled).toBe(false),
    )

    press('A')

    await expect.poll(getShownNames).toEqual(['c.jpg'])
  })

  it('shows the grid when no photo is left', async () => {
    await openFirst(['a'])

    press('A')

    expect(await screen.findByText('Total: 0')).toBeTruthy()
  })

  it('stays at a photo moved to before Immich answers', async () => {
    const archiving = Promise.withResolvers<MoveOutcome>()
    fake.archive.mockReturnValue(archiving.promise)
    await openFirst(['a', 'b', 'c'])

    press('A')
    press('ArrowRight')
    press('ArrowRight')
    archiving.resolve(archivedA)

    expect(await screen.findByText('1 photo archived.')).toBeTruthy()
    expect(getShownNames()).toEqual(['c.jpg'])
  })
})

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import { AlbumView } from '../album-view'

const album = { id: 'album-1', name: 'Beach Holiday', photoCount: 3 }
const archivedA = { trashedIds: [], archivedIds: ['a'], keptIds: [], failure: null }

describe('AlbumView, archiving the open photo', () => {
  let fake: ReturnType<typeof aPageApi>

  const press = (key: string) => fireEvent.keyDown(document.body, { key, shiftKey: key === 'A' })
  const getShownNames = () =>
    [...document.querySelectorAll<HTMLImageElement>('.tile img')].map(({ alt }) => alt)
  const openFirst = async (ids: string[]) => {
    const photos = ids.map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
    const marks = { pickedIds: [], culledIds: [], toArchiveIds: [], lookedAtIds: [] }
    fake.readAlbum.mockResolvedValue({
      photos,
      ...marks,
      isTrashOn: true,
      hasMistralKey: true,
      fullSizePixelBudget: 9,
    })
    render(<AlbumView api={fake.api} album={album} />)
    fireEvent.doubleClick(await screen.findByAltText('a.jpg'))
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbumNames.mockResolvedValue({})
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

  it('shows the grid when no photo is left', async () => {
    await openFirst(['a'])

    press('A')

    expect(await screen.findByText('0 photos, 0 picked')).toBeTruthy()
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

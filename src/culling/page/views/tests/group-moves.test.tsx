import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import { moveInHistory } from '../../../testUtils/move-in-history'
import { reloadPage, renderAlbum } from '../../../testUtils/render-album'
import type { MoveOutcome } from '../../../wire/models/move-outcome'

const ALBUM = { id: 'album-1', name: 'Any' }
const GRID_PATH = '/album/album-1'
const GROUP_GONE = 'That group is no longer here. It was finished or deleted.'
const PHOTO_GONE = 'That photo is no longer in this album.'
const nothingMoved: MoveOutcome = { trashedIds: [], archivedIds: [], keptIds: [], failure: null }

/** Pairs a second apart, each pair a minute after the last. A favourite is grouped though picked. */
const photos = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, index) =>
  aPhoto({
    ...{ id, fileName: `${id}.jpg`, isFavourite: id === 'a' },
    takenAt: `2026-05-01T10:0${Math.floor(index / 2)}:0${index % 2}.000Z`,
  }),
)
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
const getOpenIds = () =>
  [...document.querySelectorAll<HTMLElement>('.tile')].map(({ dataset }) => dataset.photoId)
const getPath = () => window.location.pathname
const getReason = () => screen.queryByRole('alert')?.textContent ?? null
const countSteps = () => window.history.length

describe('moving between the groups of an album', () => {
  let fake: ReturnType<typeof aPageApi>

  const openAlbum = async (view = '') => {
    renderAlbum(fake, ALBUM, view)
    await screen.findByAltText('a.jpg')
  }
  /** Opens the first of three groups, which has a pick. */
  const openFirstGroup = async () => {
    await openAlbum()
    press('a')
    press('Enter')
  }
  /** Returns the function that ends the delete. */
  const startTrashing = async () => {
    const moving = Promise.withResolvers<MoveOutcome>()
    fake.applyMarks.mockReturnValue(moving.promise)
    await waitFor(() =>
      expect(screen.getByText<HTMLButtonElement>(/^Delete the 1 unpicked/).disabled).toBe(false),
    )
    press('D', true)
    return () =>
      act(async () => {
        moving.resolve({ ...nothingMoved, trashedIds: ['b'] })
        await moving.promise
      })
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      ...{ photos, pickedIds: ['a'], culledIds: [], lookedAtIds: [] },
      ...{ isTrashOn: true, hasMistralKey: true, fullSizePixelBudget: 9 },
    })
    fake.readOtherAlbums.mockResolvedValue({})
    fake.markLookedAt.mockResolvedValue()
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  describe('going back from a group', () => {
    it('keeps every group, marks nothing looked at, and shows it again on going forward', async () => {
      await openFirstGroup()

      await moveInHistory(-1)
      expect(screen.getByText('Group 1 of 3 selected, 2 photos')).toBeTruthy()
      expect(fake.markLookedAt).not.toHaveBeenCalled()

      await moveInHistory(1)
      expect(getOpenIds()).toEqual(['a', 'b'])
    })
  })

  describe('"Next group"', () => {
    it('shows the next group at its own address, one step on', async () => {
      await openFirstGroup()
      const [firstPath, stepCount] = [getPath(), countSteps()]

      press('n')

      expect(getOpenIds()).toEqual(['c', 'd'])
      expect(getPath()).toMatch(/^\/album\/album-1\/compare\/[\w-]+$/)
      expect(getPath()).not.toBe(firstPath)
      expect(countSteps()).toBe(stepCount + 1)
    })

    it('leaves no way back to the group, and says so in the grid', async () => {
      await openFirstGroup()
      press('n')

      await moveInHistory(-1)

      expect(getPath()).toBe(GRID_PATH)
      expect(getReason()).toBe(GROUP_GONE)
    })
  })

  it('shows the grid and the reason, not the next group, on going back after closing one', async () => {
    await openFirstGroup()
    press('Escape')
    expect(getReason()).toBeNull()

    await moveInHistory(-1)

    expect(getOpenIds()).toEqual([])
    expect(getReason()).toBe(GROUP_GONE)
  })

  describe('"Delete the unpicked"', () => {
    it('shows the next group one step on, with no reason, when it ends while the group shows', async () => {
      await openFirstGroup()
      const [endTrashing, stepCount] = [await startTrashing(), countSteps()]

      await endTrashing()

      expect(getOpenIds()).toEqual(['c', 'd'])
      expect(countSteps()).toBe(stepCount + 1)
      expect(getReason()).toBe("1 photo moved to Immich's trash.")
    })

    it('stays on a photo opened before it ends', async () => {
      await openFirstGroup()
      const endTrashing = await startTrashing()
      await moveInHistory(-1)
      fireEvent.doubleClick(screen.getByAltText('e.jpg'))

      await endTrashing()

      expect(getOpenIds()).toEqual(['e'])
    })
  })

  describe('archiving the open photo', () => {
    beforeEach(async () => {
      fake.archive.mockResolvedValue({ ...nothingMoved, archivedIds: ['b'] })
      await openAlbum()
      fireEvent.doubleClick(screen.getByAltText('b.jpg'))
    })

    it('shows the next one at its own address, one step on, and says so on going back', async () => {
      const stepCount = countSteps()

      press('A', true)
      await expect.poll(getOpenIds).toEqual(['c'])
      expect(getPath()).toBe(`${GRID_PATH}/photo/c`)
      expect(countSteps()).toBe(stepCount + 1)

      await moveInHistory(-1)
      expect(getPath()).toBe(GRID_PATH)
      expect(screen.getAllByRole('alert')[0].textContent).toBe(PHOTO_GONE)
    })
  })

  describe('at the address of a deleted photo', () => {
    beforeEach(async () => {
      await openAlbum('/photo/gone')
    })

    it('shows the grid and the reason, which goes on opening a photo', async () => {
      expect(getPath()).toBe(GRID_PATH)
      expect(getReason()).toBe(PHOTO_GONE)

      fireEvent.doubleClick(screen.getByAltText('a.jpg'))
      await moveInHistory(-1)

      expect(getReason()).toBeNull()
    })

    it('drops the reason when a filter is chosen', () => {
      fireEvent.change(screen.getByLabelText('Photos to show'), { target: { value: 'unpicked' } })

      expect(getReason()).toBeNull()
    })
  })

  it('shows the message alone, at the same address, when the album cannot be read', async () => {
    fake.readAlbum.mockRejectedValue(new Error('Immich said no'))

    renderAlbum(fake, ALBUM, '/photo/a')

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The album could not be opened. Immich said no',
    )
    expect(document.querySelector('.grid-layout')).toBeNull()
    expect(getPath()).toBe(`${GRID_PATH}/photo/a`)
  })

  describe('the group selected in the grid', () => {
    it('is the one whose address was reloaded, though it was not finished', async () => {
      await openFirstGroup()
      press('n')
      reloadPage(fake)
      await screen.findByAltText('c.jpg')

      await moveInHistory(-2)

      expect(screen.getByText('Group 1 of 2 selected, 2 photos')).toBeTruthy()
    })

    it('is one shown by going forward while photos move, once they have moved', async () => {
      const archiving = Promise.withResolvers<MoveOutcome>()
      fake.archive.mockReturnValue(archiving.promise)
      await openFirstGroup()
      await moveInHistory(-1)
      fireEvent.click(screen.getAllByText('Group 2')[0])
      fireEvent.click(screen.getByAltText('d.jpg'))
      press('A', true)

      await moveInHistory(1)
      await act(async () => {
        archiving.resolve({ ...nothingMoved, archivedIds: ['d'] })
        await archiving.promise
      })
      await moveInHistory(-1)

      expect(screen.getByText('Group 1 of 2 selected, 2 photos')).toBeTruthy()
    })
  })
})

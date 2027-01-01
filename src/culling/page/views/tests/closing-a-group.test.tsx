import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { renderAlbum } from '../../../testUtils/render-album'
import { stubGridLayout } from '../../../../shared/testUtils/fake-grid-layout'
import { stubResizeObserver } from '../../../testUtils/fake-layout'
import type { AlbumContents } from '../../../wire/models/album-contents'
import type { MoveOutcome } from '../../../wire/models/move-outcome'

const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
/** Waits for the marks it depends on to be saved. */
const clickOnceReady = (text: string) =>
  waitFor(() => {
    const button = screen.getByText<HTMLButtonElement>(text)
    expect(button.disabled).toBe(false)
    fireEvent.click(button)
  })
const getIds = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].map(({ dataset }) => dataset.photoId)
const getComparedIds = () => getIds('.tile')
const getDrawnIds = () => getIds('.cell')
const isGridShown = () => document.querySelector('.grid') !== null
/** As a browser does, when a view that fills the window takes the grid's place. */
const goToTop = () => window.scrollTo(0, 0)

/** Minutes apart, but for the photos named, which are a second after the one before. */
const buildPhotos = (count: number, closeIds: readonly string[]) =>
  Array.from({ length: count }, (_, index) => {
    const isClose = closeIds.includes(`${index}`)
    const seconds = isClose ? (index - 1) * 60 + 1 : index * 60
    const takenAt = new Date(Date.UTC(2026, 4, 10) + seconds * 1000).toISOString()
    return aPhoto({ id: `${index}`, fileName: `${index}.jpg`, takenAt })
  })

describe('closing a group', () => {
  let fake: ReturnType<typeof aPageApi>
  let removeLayout: () => void

  const answerMove = (outcome: Partial<MoveOutcome>) =>
    fake.applyMarks.mockResolvedValue({
      ...{ trashedIds: [], archivedIds: [], keptIds: [], failure: null },
      ...outcome,
    })

  /** Shows the album with its groups made, and the first of them selected. */
  const openAlbum = async (closeIds: string[], fields: Partial<AlbumContents> = {}, count = 8) => {
    fake.readAlbum.mockResolvedValue({
      ...{ photos: buildPhotos(count, closeIds), pickedIds: [], culledIds: [] },
      ...{
        lookedAtIds: [],
        isTrashOn: true,
        hasMistralKey: true,
        fullSizePixelBudget: 9,
        ...fields,
      },
    })
    renderAlbum(fake, { id: 'album-1', name: 'Any' })
    await screen.findByAltText('0.jpg')
    press('a')
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readOtherAlbums.mockResolvedValue({})
    fake.markLookedAt.mockResolvedValue()
    fake.setMark.mockResolvedValue()
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    stubResizeObserver()
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
    vi.unstubAllGlobals()
  })

  describe('with two groups, and the first open', () => {
    it('opens the second after deleting the unpicked', async () => {
      await openAlbum(['1', '5'])
      answerMove({ trashedIds: ['1'] })
      press('Enter')
      press('p')

      await clickOnceReady('Delete the 1 unpicked (Shift+D)')

      await waitFor(() => expect(getComparedIds()).toEqual(['4', '5']))
    })

    it('opens the second after deleting the culled, once one photo is left', async () => {
      await openAlbum(['1', '5'])
      answerMove({ trashedIds: ['0'] })
      press('Enter')
      press('x')

      await clickOnceReady('Delete the 1 culled (Shift+X)')

      await waitFor(() => expect(getComparedIds()).toEqual(['4', '5']))
    })

    it('opens the second with "Next group", and shows the grid after the last', async () => {
      await openAlbum(['1', '5'])
      press('Enter')

      press('n')
      expect(getComparedIds()).toEqual(['4', '5'])

      press('n')
      expect(isGridShown()).toBe(true)
    })

    it('opens the second once one photo is left by ungrouping', async () => {
      await openAlbum(['1', '5'])
      press('Enter')

      press('u')

      expect(getComparedIds()).toEqual(['4', '5'])
    })

    it('stays on the grid when its pick is grouped again and that group selected', async () => {
      await openAlbum(['1', '5'])
      press('Enter')
      press('Escape')

      fireEvent.click(screen.getByAltText('0.jpg'))
      fireEvent.click(screen.getByAltText('2.jpg'))
      press('g')
      fireEvent.click(screen.getAllByText('Group 1')[0])

      expect(screen.getByText('Group 1 of 2 selected, 2 photos')).toBeTruthy()
      expect(isGridShown()).toBe(true)
    })
  })

  it('stays on the group after deleting the culled, while two photos are left', async () => {
    await openAlbum([])
    answerMove({ trashedIds: ['0'] })
    ;['0', '1', '2'].forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
    press('g')
    press('Enter')
    press('x')

    await clickOnceReady('Delete the 1 culled (Shift+X)')
    await screen.findByText("1 photo moved to Immich's trash.")

    expect(getComparedIds()).toEqual(['1', '2'])
  })

  it('shows the grid after deleting the unpicked of the last group', async () => {
    await openAlbum(['1'])
    answerMove({ trashedIds: ['1'] })
    press('Enter')
    press('p')

    await clickOnceReady('Delete the 1 unpicked (Shift+D)')
    await waitFor(() => expect(isGridShown()).toBe(true))

    expect(getDrawnIds()).toEqual(['0', '2', '3', '4', '5', '6', '7'])
  })

  describe('far down a long album', () => {
    it('draws a group opened from off screen', async () => {
      await openAlbum(['801'], {}, 1000)
      act(() => {
        window.scrollTo(0, 0)
        window.dispatchEvent(new Event('scroll'))
      })
      press('Enter')
      goToTop()

      press('Escape')

      expect(getDrawnIds()).toContain('800')
    })

    it('draws the group reached with "Next group", not the first', async () => {
      await openAlbum(['1', '801'], {}, 1000)
      press('Enter')
      goToTop()
      press('n')

      press('Escape')

      expect(getDrawnIds()).toContain('800')
      expect(getDrawnIds()).not.toContain('0')
    })

    it('stays at the group when it was left before its delete finished', async () => {
      await openAlbum(['1', '801'], {}, 1000)
      const moving = Promise.withResolvers<MoveOutcome>()
      fake.applyMarks.mockReturnValue(moving.promise)
      press('Enter')
      goToTop()
      press('p')
      await clickOnceReady('Delete the 1 unpicked (Shift+D)')
      press('Escape')

      await act(async () => {
        moving.resolve({ trashedIds: ['1'], archivedIds: [], keptIds: [], failure: null })
        await moving.promise
      })

      expect(screen.getByText('Group 1 of 1 selected, 2 photos')).toBeTruthy()
      expect(getIds('[aria-current="true"]')).toEqual(['0'])
      expect(window.scrollY).toBe(0)
    })

    it('draws a group opened from one photo', async () => {
      await openAlbum(['801'], {}, 1000)
      fireEvent.doubleClick(screen.getByAltText('800.jpg'))
      goToTop()
      press('Enter')
      expect(getComparedIds()).toEqual(['800', '801'])

      press('Escape')

      expect(getDrawnIds()).toContain('800')
    })
  })

  describe('of photos compared without a group', () => {
    const compare = (...ids: string[]) => {
      press('Escape')
      ids.forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
      press('Enter')
    }

    it('leaves the grid scrolled as it was', async () => {
      await openAlbum([], {}, 1000)
      act(() => {
        window.scrollTo(0, 3000)
        window.dispatchEvent(new Event('scroll'))
      })
      compare('40', '41')
      goToTop()

      press('Escape')

      expect(window.scrollY).toBe(3000)
    })

    it('shows the grid after deleting the unpicked, with the pick still there', async () => {
      await openAlbum([], { pickedIds: ['0'] })
      answerMove({ trashedIds: ['1'] })
      compare('0', '1')

      press('D', true)
      await waitFor(() => expect(isGridShown()).toBe(true))

      expect(getDrawnIds()).toEqual(['0', '2', '3', '4', '5', '6', '7'])
    })

    it('leaves others open when a delete finishes after they were opened', async () => {
      await openAlbum([], { pickedIds: ['0'] })
      const moving = Promise.withResolvers<MoveOutcome>()
      fake.applyMarks.mockReturnValue(moving.promise)
      compare('0', '1')
      press('D', true)
      press('Escape')
      compare('2', '3')

      await act(async () => {
        moving.resolve({ trashedIds: ['1'], archivedIds: [], keptIds: [], failure: null })
        await moving.promise
      })

      expect(getComparedIds()).toEqual(['2', '3'])
    })
  })
})

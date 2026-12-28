import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import type { WeeklyPicks } from '../../../../wire/models/weekly-picks'
import type { CullSession } from '../../../session/cull-session'
import { WeeklyPicksView } from '../weekly-picks-view'

const photos = ['a', 'b', 'c', 'd', 'e'].map((id) => aPhoto({ id, fileName: `${id}.jpg` }))

const READ = someWeeklyPicks({
  picks: [aPick({ name: 'Example Book', photoIds: ['a', 'c'] })],
  quotes: [aQuote({ text: 'Made-up words.', author: 'A. Speaker', photoIds: ['b'] })],
  nothingFoundIds: ['d'],
  unusableIds: ['e'],
})
const MARKDOWN =
  '#picks\n- Example Book: A made-up novel.\n\n#quotes\n- "Made-up words." - A. Speaker'

const press = (key: string) => fireEvent.keyDown(document.body, { key })
const getShownNames = () => screen.getAllByRole('img').map((image) => image.getAttribute('alt'))
const getMarkedText = () => document.querySelector('mark')?.textContent
const getCaption = (id: string) =>
  [...document.querySelectorAll(`[data-photo-id="${id}"] p`)].map((line) => line.textContent)

describe('WeeklyPicksView', () => {
  const onClose = vi.fn()
  let fake: ReturnType<typeof aPageApi>
  let session: CullSession

  const open = async (fields: Partial<CullSession> = {}, screenshots = photos) => {
    session = aCullSession({ state: aCullState({ photos }), ...fields })
    render(<WeeklyPicksView api={fake.api} {...{ session, screenshots, onClose }} />)
    await act(() => Promise.resolve())
  }
  const openRead = (weeklyPicks: WeeklyPicks, fields: Partial<CullSession> = {}) => {
    fake.readWeeklyPicks.mockResolvedValue(weeklyPicks)
    return open(fields)
  }

  beforeEach(() => {
    fake = aPageApi()
    fake.readWeeklyPicks.mockReturnValue(new Promise(() => {}))
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  describe('while reading', () => {
    it('says how many screenshots are being read, and shows them without captions', async () => {
      await open()

      expect(screen.getByText('Mistral is reading 5 screenshots')).toBeTruthy()
      expect(getShownNames()).toEqual(['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg'])
      expect(getCaption('a')).toEqual([])
    })

    it('names one screenshot in the singular', async () => {
      await open({}, photos.slice(0, 1))

      expect(screen.getByText('Mistral is reading 1 screenshot')).toBeTruthy()
    })

    it.each([
      ['Cancel', () => fireEvent.click(screen.getByText('Cancel'))],
      ['Escape', () => press('Escape')],
    ])('closes with %s', async (_, actFn) => {
      await open()

      actFn()

      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('undoes on z', async () => {
      await open()

      press('z')

      expect(session.undo).toHaveBeenCalledTimes(1)
    })
  })

  describe('when the reading failed', () => {
    beforeEach(() => {
      fake.readWeeklyPicks.mockRejectedValueOnce(new Error('Mistral said no'))
      return open()
    })

    it('shows why, and reads again from Try again', () => {
      expect(screen.getByRole('alert').textContent).toBe('Mistral said no')

      fireEvent.click(screen.getByText('Try again'))

      expect(screen.getByText('Mistral is reading 5 screenshots')).toBeTruthy()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('closes from Back to the grid', () => {
      fireEvent.click(screen.getByText('Back to the grid (Esc)'))

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('when the reading is done', () => {
    it('shows the markdown, with no line marked', async () => {
      await openRead(READ)

      expect(document.querySelector('pre')?.textContent).toBe(MARKDOWN)
      expect(getMarkedText()).toBeUndefined()
    })

    it('captions each screenshot with what it gave', async () => {
      await openRead(READ)

      expect(photos.map(({ id }) => getCaption(id))).toEqual([
        ['Example Book'],
        ['Quote by A. Speaker'],
        ['Example Book'],
        ['Nothing found'],
        ['Answer could not be used'],
      ])
    })

    it('captions a quote with no author as a quote alone', async () => {
      await openRead(someWeeklyPicks({ quotes: [aQuote({ author: null, photoIds: ['a'] })] }))

      expect(getCaption('a')).toEqual(['Quote'])
    })

    it('says which of the list are kept, and why, and counts them', async () => {
      const state = aCullState({ photos, pickedIds: ['a', 'd'], toArchiveIds: ['b', 'e'] })
      await openRead(READ, { state })

      expect(['a', 'b', 'd', 'e'].map(getCaption)).toEqual([
        ['Example Book', 'Picked, so it stays'],
        ['Quote by A. Speaker', 'Marked to archive, so it stays'],
        ['Nothing found'],
        ['Answer could not be used'],
      ])
      expect(screen.getByText(/^Picked or marked to archive: 2 of 5 screenshots/)).toBeTruthy()
    })

    it('names the other albums of each', async () => {
      await openRead(READ, { otherAlbumNames: { b: ['Photo Frame'] } })

      expect(getCaption('a')).toEqual(['Example Book'])
      expect(getCaption('b')).toEqual(['Quote by A. Speaker', 'Also in Photo Frame'])
    })
  })

  it('shows what was left out, but no list or Commit section, when there is no pick or quote', async () => {
    await openRead(someWeeklyPicks({ nothingFoundIds: photos.map(({ id }) => id) }))

    expect(screen.getByText('Nothing found in any of the screenshots.')).toBeTruthy()
    expect(document.querySelector('pre')).toBeNull()
    expect(screen.queryByLabelText('Commit')).toBeNull()
  })

  describe('when a screenshot is pressed', () => {
    const pressPhoto = (id: string) => fireEvent.click(screen.getByAltText(`${id}.jpg`))

    beforeEach(() => openRead(READ))

    it('shows it alone with its caption, marks its line, and leaves the text as it was', () => {
      pressPhoto('b')

      expect(getShownNames()).toEqual(['b.jpg'])
      expect(screen.getByText('Quote by A. Speaker')).toBeTruthy()
      expect(getMarkedText()).toBe('- "Made-up words." - A. Speaker')
      expect(document.querySelector('pre')?.textContent).toBe(MARKDOWN)
    })

    it('marks no line when it gave none', () => {
      pressPhoto('d')

      expect(getShownNames()).toEqual(['d.jpg'])
      expect(getMarkedText()).toBeUndefined()
    })

    it.each([
      ['All screenshots', () => fireEvent.click(screen.getByText('All screenshots (Esc)'))],
      ['a press on it', () => pressPhoto('b')],
      ['Escape', () => press('Escape')],
    ])('brings the others back with %s, and focuses the one that was large', (_, actFn) => {
      pressPhoto('b')

      actFn()

      expect(getShownNames()).toHaveLength(5)
      expect(document.activeElement).toBe(screen.getByAltText('b.jpg').parentElement)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('scrolls to the one that was large once the others are back', () => {
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
      pressPhoto('d')

      press('Escape')

      const item = document.querySelector('[data-photo-id="d"]')
      expect(scrollIntoView.mock.contexts).toEqual([item])
      scrollIntoView.mockRestore()
    })

    it('names Escape on the button it presses, and closes on the second one', () => {
      pressPhoto('b')
      const toolbar = document.querySelector<HTMLElement>('.toolbar') as HTMLElement
      expect(within(toolbar).getByText('Back to the grid')).toBeTruthy()

      press('Escape')
      press('Escape')

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })
})

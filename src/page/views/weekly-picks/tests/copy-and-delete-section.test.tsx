import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksDraft } from '../../../hooks/weekly-picks/picks-draft'
import type { CullSession } from '../../../session/cull-session'
import { CopyAndDeleteSection } from '../copy-and-delete-section'

const COPY_FAILED = 'Could not copy the list, so nothing was deleted.'
const draft = PicksDraft.start(
  someWeeklyPicks({
    picks: [aPick({ name: 'Book', points: ['a novel'], photoIds: ['a', 'b'] })],
    quotes: [aQuote({ text: 'Words.', photoIds: ['c'] })],
  }),
)

describe('CopyAndDeleteSection', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()
  const onDeleted = vi.fn()

  const renderSection = (fields: Partial<CullSession> = {}, shownDraft = draft) => {
    const session = aCullSession(fields)
    render(<CopyAndDeleteSection draft={shownDraft} {...{ session, onDeleted }} />)
    return session
  }
  const getButton = () => screen.getByRole<HTMLButtonElement>('button')
  const pressButton = () =>
    act(async () => {
      fireEvent.click(getButton())
      await Promise.resolve()
    })

  beforeEach(() => {
    vi.clearAllMocks()
    writeText.mockReset().mockResolvedValue()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('copies the markdown, deletes every screenshot of the list, then closes', async () => {
    const session = renderSection()
    expect(getButton().textContent).toBe('Copy and delete 3')

    await pressButton()

    expect(writeText).toHaveBeenCalledWith('Book\n- a novel\n\n"Words."')
    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b', 'c'])
    expect(writeText.mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(session.trashUnpicked).mock.invocationCallOrder[0],
    )
    expect(onDeleted).toHaveBeenCalledTimes(1)
  })

  it('copies the text as the user changed it, and spares a screenshot they excluded', async () => {
    const session = renderSection({}, draft.write(0, 'My book').exclude('c'))

    await pressButton()

    expect(writeText).toHaveBeenCalledWith('My book')
    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b'])
  })

  it('deletes those that gave nothing too', async () => {
    const weeklyPicks = someWeeklyPicks({
      quotes: [aQuote({ photoIds: ['a'] })],
      nothingFoundIds: ['b'],
      unusableIds: ['c'],
    })
    const session = renderSection({}, PicksDraft.start(weeklyPicks))

    await pressButton()

    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b', 'c'])
  })

  it('deletes without touching the clipboard when there is no text', async () => {
    const session = renderSection({}, draft.write(0, '').write(1, ''))
    expect(getButton().textContent).toBe('Delete 3')

    await pressButton()

    expect(writeText).not.toHaveBeenCalled()
    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b', 'c'])
    expect(onDeleted).toHaveBeenCalledTimes(1)
  })

  it('leaves out one that is picked, and one marked to archive', async () => {
    const session = renderSection({ state: aCullState({ pickedIds: ['a'], toArchiveIds: ['c'] }) })

    await pressButton()

    expect(session.trashUnpicked).toHaveBeenCalledWith(['b'])
  })

  it('counts and deletes only those still in the album when some were deleted before', async () => {
    const photos = ['c', 'x'].map((id) => aPhoto({ id }))
    const session = renderSection({ state: aCullState({ photos }) })
    expect(getButton().textContent).toBe('Copy and delete 1')

    await pressButton()

    expect(session.trashUnpicked).toHaveBeenCalledWith(['c'])
  })

  it('says that nothing was deleted, deletes nothing and stays open when the copy fails', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const session = renderSection()

    await pressButton()

    expect(screen.getByText(COPY_FAILED)).toBeTruthy()
    expect(session.trashUnpicked).not.toHaveBeenCalled()
    expect(onDeleted).not.toHaveBeenCalled()
  })

  it('takes that message away when the next copy works', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'))
    renderSection()
    await pressButton()

    await pressButton()

    expect(screen.queryByText(COPY_FAILED)).toBeNull()
  })

  it('stays open when the delete fails', async () => {
    renderSection({ trashUnpicked: vi.fn(() => Promise.resolve(false)) })

    await pressButton()

    expect(onDeleted).not.toHaveBeenCalled()
  })

  it("is disabled, and says so, when Immich's trash is off", () => {
    renderSection({ isTrashOn: false })

    expect(getButton().disabled).toBe(true)
    expect(screen.getByText("Immich's trash is off")).toBeTruthy()
  })
})

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { CullSession } from '../../../session/cull-session'
import { CopyAndDeleteSection } from '../copy-and-delete-section'

const COPY_FAILED = 'Could not copy the list, so nothing was deleted.'
const lines = [
  { text: '#picks', photoIds: [] },
  { text: '- Book: A novel.', photoIds: ['a', 'b'] },
  { text: '', photoIds: [] },
  { text: '#quotes', photoIds: [] },
  { text: '- "Words."', photoIds: ['c'] },
]

describe('CopyAndDeleteSection', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()
  const onDeleted = vi.fn()

  const renderSection = (fields: Partial<CullSession> = {}) => {
    const session = aCullSession(fields)
    render(<CopyAndDeleteSection {...{ session, lines, onDeleted }} />)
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

    expect(writeText).toHaveBeenCalledWith('#picks\n- Book: A novel.\n\n#quotes\n- "Words."')
    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b', 'c'])
    expect(writeText.mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(session.trashUnpicked).mock.invocationCallOrder[0],
    )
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

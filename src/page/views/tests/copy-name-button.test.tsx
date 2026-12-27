import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CopyNameButton } from '../copy-name-button'

describe('CopyNameButton', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()
  const [onClick, onDoubleClick] = [vi.fn(), vi.fn()]

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(
      <div onClick={onClick} onDoubleClick={onDoubleClick}>
        <CopyNameButton fileName="IMG_0001.jpg" />
      </div>,
    )
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('copies the name, and says so for a moment', async () => {
    writeText.mockResolvedValue()
    vi.useFakeTimers({ shouldAdvanceTime: true })

    fireEvent.click(screen.getByLabelText('Copy file name'))

    expect(writeText).toHaveBeenCalledWith('IMG_0001.jpg')
    expect(await screen.findByLabelText('Copied')).toBeTruthy()
    expect(await screen.findByLabelText('Copy file name', {}, { timeout: 3000 })).toBeTruthy()
  })

  it('says so when the browser refuses', async () => {
    writeText.mockRejectedValue(new Error('denied'))

    fireEvent.click(screen.getByLabelText('Copy file name'))

    expect(await screen.findByLabelText('Could not copy')).toBeTruthy()
  })

  it('leaves the photo around it unselected and unopened', () => {
    writeText.mockResolvedValue()

    fireEvent.click(screen.getByRole('button'))
    fireEvent.doubleClick(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
    expect(onDoubleClick).not.toHaveBeenCalled()
  })
})

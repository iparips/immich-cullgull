import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../../testUtils/a-cull-session'
import { albumGridProps } from '../../../../../testUtils/album-grid-props'
import type { CullSession } from '../../../../session/cull-session'
import { AlbumGrid } from '../../album-grid'

const MISSING_KEY = 'MISTRAL_API_KEY is missing from .env'

describe('SummariseButton', () => {
  const onSummarise = vi.fn()

  const renderSelecting = (startSelectedIds: string[], fields: Partial<CullSession> = {}) => {
    const session = aCullSession(fields)
    render(<AlbumGrid {...albumGridProps()} {...{ session, startSelectedIds, onSummarise }} />)
    return screen.getByText<HTMLButtonElement>(/^Summarise/)
  }

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('is disabled, names no count and gives no reason when nothing is selected', () => {
    const button = renderSelecting([], { hasMistralKey: false })

    expect(button.textContent).toBe('Summarise with Mistral (Shift+S)')
    expect(button.disabled).toBe(true)
    expect(screen.queryByText(MISSING_KEY)).toBeNull()
  })

  it('says how many photos it summarises, and passes on their IDs when pressed', () => {
    const button = renderSelecting(['a', 'c'])

    fireEvent.click(button)

    expect(button.textContent).toBe('Summarise the 2 selected with Mistral (Shift+S)')
    expect(onSummarise.mock.calls).toEqual([[['a', 'c']]])
  })

  it('is disabled, and names the setting, when there is no Mistral key', () => {
    const button = renderSelecting(['a'], { hasMistralKey: false })

    expect(button.disabled).toBe(true)
    expect(screen.getByText(MISSING_KEY).className).toBe('blocker')
  })

  it('is disabled, and says so, while photos are moving', () => {
    const button = renderSelecting(['a'], { isMoving: true })

    expect(button.disabled).toBe(true)
    expect(button.title).toBe('Moving photos')
  })

  describe('Shift+S', () => {
    const pressKey = () => fireEvent.keyDown(document.body, { key: 'S', shiftKey: true })

    it('passes on the IDs of the selected photos, as the button does', () => {
      renderSelecting(['a', 'c'])

      pressKey()

      expect(onSummarise.mock.calls).toEqual([[['a', 'c']]])
    })

    it.each<[string, string[], Partial<CullSession>]>([
      ['nothing is selected', [], {}],
      ['there is no Mistral key', ['a'], { hasMistralKey: false }],
      ['photos are moving', ['a'], { isMoving: true }],
    ])('sends nothing when %s', (_, startSelectedIds, fields) => {
      renderSelecting(startSelectedIds, fields)

      pressKey()

      expect(onSummarise).not.toHaveBeenCalled()
    })
  })
})

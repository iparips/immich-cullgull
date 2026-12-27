import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Shortcut } from '../../hooks/shortcuts/shortcut'
import { ShortcutsPane } from '../shortcuts-pane'

describe('ShortcutsPane', () => {
  const toggle = vi.fn()
  const shortcuts = [
    new Shortcut('Pick or unpick', { p: vi.fn() }),
    new Shortcut('Back to the grid', { Escape: vi.fn() }),
  ]
  const renderPane = (isOpen: boolean) =>
    render(<ShortcutsPane {...{ shortcuts, isOpen, toggle }} />)
  const getTexts = (selector: string) =>
    [...document.querySelectorAll(selector)].map(({ textContent }) => textContent)

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('draws nothing while closed', () => {
    expect(renderPane(false).container.childElementCount).toBe(0)
  })

  it("lists each shortcut's keys and label", () => {
    renderPane(true)

    expect(document.querySelector('dialog')?.open).toBe(true)
    expect(getTexts('dt')).toEqual(['P', 'Escape'])
    expect(getTexts('dd')).toEqual(['Pick or unpick', 'Back to the grid'])
  })

  it.each([
    ['from its button', () => fireEvent.click(screen.getByText('Close (?)'))],
    ['when the browser closes the dialog', () => document.querySelector('dialog')?.close()],
  ])('closes %s', (_, actFn) => {
    renderPane(true)

    actFn()

    expect(toggle).toHaveBeenCalledOnce()
  })
})

import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import {
  aLooseView,
  clickPhoto,
  press,
  readFocused,
  readSelected,
  readShown,
  renderUngrouped,
} from './render-ungrouped'

describe('UngroupedPage', () => {
  let removeLayout: () => void

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('leads to Groups, with no toolbar, when no album is chosen', async () => {
    await renderUngrouped(aLooseView('', { album: null }))

    expect(screen.getByText(/^Choose the album to post from under/).textContent).toBe(
      'Choose the album to post from under Groups.',
    )
    expect(screen.queryByRole('button', { name: 'Refresh' })).toBeNull()
  })

  it('shows each photo under its month, with its thumbnail', async () => {
    await renderUngrouped(aLooseView('ab'))

    expect(readShown()).toEqual(['a', 'b'])
    expect(screen.getByRole('heading', { name: 'December 2026' })).toBeDefined()
    expect(screen.getByAltText('a.jpg').getAttribute('src')).toBe('/api/album-photos/a/thumbnail')
  })

  it('says so when no photo is loose, and "Refresh" reads the album again', async () => {
    const fake = await renderUngrouped(aLooseView(''))
    fake.refresh.mockResolvedValue(aLooseView('a'))
    const nothing = 'No photo is ungrouped. Press "Refresh" to read the album again.'
    expect(screen.getByText(nothing)).toBeDefined()

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    await waitFor(() => expect(readShown()).toEqual(['a']))
    expect(screen.queryByText(nothing)).toBeNull()
  })

  it('selects the range, and counts it, from a click and then Shift and a click', async () => {
    await renderUngrouped(aLooseView('abcd'))
    expect(screen.queryByText(/selected$/)).toBeNull()

    clickPhoto('b')
    clickPhoto('d', { shiftKey: true })

    expect(readSelected()).toEqual(['b', 'c', 'd'])
    expect(screen.getByText('3 selected')).toBeDefined()
  })

  it('selects the photo with the focus from Space, and clears it from Escape', async () => {
    await renderUngrouped(aLooseView('abc'))

    press('ArrowRight')
    press(' ')
    expect([readFocused(), readSelected()]).toEqual([['b'], ['b']])
    press('Escape')

    expect(readSelected()).toEqual([])
  })

  it('does nothing from Space and Enter when there is no photo', async () => {
    await renderUngrouped(aLooseView(''))

    press(' ')
    press('Enter')

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

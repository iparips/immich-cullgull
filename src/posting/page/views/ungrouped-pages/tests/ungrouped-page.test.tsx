import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { aGroupingAnswer, aGroupView } from '../../../../testUtils/a-posts-view'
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

  it('leads to the groups to review when no photo is loose', async () => {
    const groups = [aGroupView({ postId: 1 }), aGroupView({ postId: 2 })]
    await renderUngrouped(aLooseView('', { groups }))

    fireEvent.click(screen.getByRole('link', { name: 'Review 2 groups' }))

    expect(await screen.findByRole('link', { name: /^Groups/, current: 'page' })).toBeDefined()
  })

  it.each([
    ['a photo is loose', aLooseView('a', { groups: [aGroupView()] })],
    ['there is no group', aLooseView('')],
  ])('leads to no group to review when %s', async (_, view) => {
    await renderUngrouped(view)

    expect(screen.queryByRole('link', { name: /^Review/ })).toBeNull()
  })

  it('selects the range, and counts it, from a click and then Shift and a click', async () => {
    await renderUngrouped(aLooseView('abcd'))
    expect(screen.queryByText(/selected$/)).toBeNull()

    clickPhoto('b')
    clickPhoto('d', { shiftKey: true })

    expect(readSelected()).toEqual(['b', 'c', 'd'])
    expect(screen.getByText('3 selected')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Group 3 photos G' })).toBeDefined()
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

  it('opens nothing from G when no photo is selected', async () => {
    await renderUngrouped(aLooseView('abc'))

    press('g')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Group G' }).disabled).toBe(true)
  })

  it('opens the dialog from G, where g is then typed', async () => {
    await renderUngrouped(aLooseView('abc'))
    clickPhoto('a')

    press('g')
    const wasHandled = !fireEvent.keyDown(screen.getByLabelText('Title'), { key: 'g' })

    expect(wasHandled).toBe(false)
    expect(screen.getAllByRole('dialog', { name: 'Group 1 photo' })).toHaveLength(1)
  })

  it('keeps the photos that were not grouped, and undoes from Z', async () => {
    const fake = await renderUngrouped(aLooseView('abc'))
    fake.makeGroup.mockResolvedValue(
      aGroupingAnswer({ view: aLooseView('c'), changedIds: ['a', 'b'] }),
    )
    clickPhoto('a')
    clickPhoto('b', { shiftKey: true })
    fireEvent.click(screen.getByRole('button', { name: 'Group 2 photos G' }))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Trams' } })

    fireEvent.click(screen.getByRole('button', { name: 'Group' }))

    await waitFor(() => expect(readShown()).toEqual(['c']))
    expect(readFocused()).toEqual(['c'])
    press('z')
    expect(fake.undoGrouping).toHaveBeenCalledWith(12, ['a', 'b'])
    await screen.findByRole('button', { name: 'Refresh' })
  })

  it('disables "Group" while the album is read again', async () => {
    const fake = await renderUngrouped(aLooseView('abc'))
    fake.refresh.mockReturnValue(new Promise(() => {}))
    clickPhoto('a')

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    const group = screen.getByRole<HTMLButtonElement>('button', { name: 'Group 1 photo G' })
    expect(group.disabled).toBe(true)
  })

  it('selects the photos again when undoing brings them back', async () => {
    const fake = await renderUngrouped(aLooseView('abc', { groups: [aGroupView()] }))
    fake.addPhotos.mockResolvedValue(aGroupingAnswer({ view: aLooseView('c'), changedIds: ['a'] }))
    clickPhoto('a')
    fireEvent.contextMenu(screen.getByAltText('a.jpg'))
    fireEvent.click(screen.getByRole('button', { name: /^Add to/ }))
    await waitFor(() => expect(readShown()).toEqual(['c']))

    press('z')

    await waitFor(() => expect(readShown()).toEqual(['a', 'b', 'c']))
    expect(readSelected()).toEqual(['a'])
  })

  it('disables "Group" and "Refresh" while a change runs', async () => {
    const fake = await renderUngrouped(aLooseView('abc', { groups: [aGroupView()] }))
    fake.addPhotos.mockReturnValue(new Promise(() => {}))
    clickPhoto('a')

    fireEvent.contextMenu(screen.getByAltText('a.jpg'))
    fireEvent.click(screen.getByRole('button', { name: /^Add to/ }))

    expect(
      ['Group 1 photo G', 'Refresh'].map(
        (name) => screen.getByRole<HTMLButtonElement>('button', { name }).disabled,
      ),
    ).toEqual([true, true])
  })
})

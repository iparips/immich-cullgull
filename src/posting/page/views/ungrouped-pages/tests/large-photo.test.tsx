import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { aGroupingAnswer, aGroupView } from '../../../../testUtils/a-posts-view'
import type { GroupingAnswer } from '../../../../wire/models/grouping'
import {
  aLooseView,
  clickPhoto,
  press,
  readFocused,
  readSelected,
  renderUngrouped,
} from './render-ungrouped'

describe('LargePhoto', () => {
  let removeLayout: () => void
  const getLarge = () => within(screen.getByRole('dialog', { name: 'One photo' }))
  const readLarge = () => [
    getLarge().getByRole('img').getAttribute('src'),
    getLarge().getByText(/ of /).textContent,
  ]
  const getButton = (name: string) => getLarge().getByRole<HTMLButtonElement>('button', { name })
  const openSecond = async () => {
    await renderUngrouped(aLooseView('abc'))
    fireEvent.doubleClick(screen.getByAltText('b.jpg'))
  }

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('shows the photo with the focus from Enter, with its place among all', async () => {
    await renderUngrouped(aLooseView('abc'))

    press('Enter')

    expect(readLarge()).toEqual(['/api/album-photos/a/preview', '1 of 3'])
    expect(getButton('Photo before').disabled).toBe(true)
  })

  it('shows the photo that was double-clicked', async () => {
    await openSecond()

    expect(readLarge()).toEqual(['/api/album-photos/b/preview', '2 of 3'])
  })

  it('goes to the next photo from the right arrow, and the grid has its focus there', async () => {
    await openSecond()

    press('ArrowRight')
    expect(readLarge()).toEqual(['/api/album-photos/c/preview', '3 of 3'])
    press('Escape')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(readFocused()).toEqual(['c'])
  })

  it('stays at the last photo, whose button for the next is disabled', async () => {
    await openSecond()

    fireEvent.click(getButton('Photo after'))
    press('ArrowRight')

    expect(readLarge()[1]).toBe('3 of 3')
    expect(getButton('Photo after').disabled).toBe(true)
  })

  it('goes back from its buttons and the left arrow', async () => {
    await openSecond()

    press('ArrowLeft')
    expect(readLarge()[1]).toBe('1 of 3')
    fireEvent.click(getButton('Photo after'))
    fireEvent.click(getButton('Photo before'))
    expect(readLarge()[1]).toBe('1 of 3')
    fireEvent.click(getButton('Back to the grid'))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('leaves the keys of the grid without effect', async () => {
    await renderUngrouped(aLooseView('abc'))
    clickPhoto('b')
    press('Enter')

    press(' ')
    press('g')

    expect(readSelected()).toEqual(['b'])
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
  })

  it('stays closed when photos come back after the last one left the grid', async () => {
    const fake = await renderUngrouped(aLooseView('a', { groups: [aGroupView()] }))
    const answer = Promise.withResolvers<GroupingAnswer>()
    fake.addPhotos.mockReturnValue(answer.promise)
    fireEvent.contextMenu(screen.getByAltText('a.jpg'))
    fireEvent.click(screen.getByRole('button', { name: /^Add to/ }))
    press('Enter')

    answer.resolve(aGroupingAnswer({ view: aLooseView(''), changedIds: ['a'] }))
    await screen.findByText(/^No photo is ungrouped/)
    press('z')

    await screen.findByAltText('a.jpg')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('says so when the picture does not load', async () => {
    await openSecond()

    fireEvent.error(getLarge().getByRole('img'))

    expect(getLarge().getByText('The picture did not load. Reload the page.')).toBeDefined()
  })

  it('shows the next photo after one that did not load', async () => {
    await openSecond()
    fireEvent.error(getLarge().getByRole('img'))

    press('ArrowRight')

    expect(readLarge()).toEqual(['/api/album-photos/c/preview', '3 of 3'])
  })
})

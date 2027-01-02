import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { aGroupView } from '../../../../testUtils/a-posts-view'
import { aLooseView, clickPhoto, renderUngrouped } from './render-ungrouped'

describe('GroupingMenu', () => {
  let removeLayout: () => void
  const rightClick = (id: string) => fireEvent.contextMenu(screen.getByAltText(`${id}.jpg`))
  const getMenu = (name: string) => within(screen.getByRole('dialog', { name }))

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('opens the clicked photo from "Look closer", whatever is selected', async () => {
    await renderUngrouped(aLooseView('abc'))
    clickPhoto('a')
    clickPhoto('b')
    rightClick('b')

    fireEvent.click(getMenu('2 photos').getByRole('button', { name: /Look closer/ }))

    expect(screen.queryByRole('dialog', { name: '2 photos' })).toBeNull()
    expect(getMenu('One photo').getByText('2 of 3')).toBeDefined()
  })

  describe('with two groups', () => {
    const groups = [
      aGroupView({ postId: 12, title: 'Trams' }),
      aGroupView({ postId: 13, title: null, name: '2026-12/boats' }),
    ]
    const readButtons = (name: string) => getMenu(name).getAllByRole<HTMLButtonElement>('button')

    it('lists them by title, the latest made first', async () => {
      await renderUngrouped(aLooseView('abc', { groups }))

      rightClick('a')

      expect(readButtons('1 photo').map(({ textContent }) => textContent)).toEqual([
        'New group… G',
        'Add to 2026-12/boats',
        'Add to Trams',
        'Look closer Enter',
      ])
    })

    it('adds every selected photo to the group chosen', async () => {
      const fake = await renderUngrouped(aLooseView('abc', { groups }))
      clickPhoto('a')
      clickPhoto('b')
      rightClick('b')

      fireEvent.click(getMenu('2 photos').getByText('Add to Trams'))

      expect(fake.addPhotos).toHaveBeenCalledWith(12, ['a', 'b'])
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })

    it('names a new group for the clicked photo alone, outside the selection', async () => {
      await renderUngrouped(aLooseView('abc', { groups }))
      clickPhoto('a')
      clickPhoto('b')
      rightClick('c')

      fireEvent.click(getMenu('1 photo').getByText(/^New group/))

      expect(screen.getByRole('dialog', { name: 'Group 1 photo' })).toBeDefined()
    })

    it('shows in the notice why adding was refused, until it is closed', async () => {
      const fake = await renderUngrouped(aLooseView('abc', { groups }))
      fake.addPhotos.mockRejectedValue(new Error('No longer here.'))
      rightClick('a')

      fireEvent.click(getMenu('1 photo').getByText('Add to Trams'))

      expect((await screen.findByRole('alert')).textContent).toBe('No longer here.')
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('can only look closer while a change runs', async () => {
      const fake = await renderUngrouped(aLooseView('abc', { groups }))
      fake.addPhotos.mockReturnValue(new Promise(() => {}))
      rightClick('a')
      fireEvent.click(getMenu('1 photo').getByText('Add to Trams'))

      rightClick('b')

      expect(readButtons('1 photo').map(({ disabled }) => disabled)).toEqual([
        true,
        true,
        true,
        false,
      ])
    })
  })
})

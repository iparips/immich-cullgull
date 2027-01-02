import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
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
})

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { PageAddress } from '../../hooks/use-address'
import { PageBar } from '../page-bar'

describe('PageBar', () => {
  const readLinks = (address: PageAddress) => {
    render(<PageBar address={address} looseCount={1212} />)
    return screen
      .getAllByRole('link')
      .map((link) => [
        link.textContent,
        link.getAttribute('href'),
        link.getAttribute('aria-current'),
      ])
  }

  afterEach(cleanup)

  it.each<PageAddress>([{ page: 'groups' }, { page: 'group', postId: 12 }])(
    'counts the loose photos, and marks Groups, at %j',
    (address) => {
      expect(readLinks(address)).toEqual([
        ['Ungrouped 1,212', '#/ungrouped', null],
        ['Groups', '#/groups', 'page'],
      ])
    },
  )

  it('marks Ungrouped alone when it is the current page', () => {
    expect(readLinks({ page: 'ungrouped' })).toEqual([
      ['Ungrouped 1,212', '#/ungrouped', 'page'],
      ['Groups', '#/groups', null],
    ])
  })
})

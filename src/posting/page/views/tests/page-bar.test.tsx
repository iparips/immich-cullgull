import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { PageAddress } from '../../hooks/use-address'
import { PageBar } from '../page-bar'

describe('PageBar', () => {
  const readLinks = (address: PageAddress) => {
    render(<PageBar address={address} inboxCount={1005} looseCount={1212} />)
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
    'counts the lines of the Inbox and the loose photos, and marks Groups, at %j',
    (address) => {
      expect(readLinks(address)).toEqual([
        ['Inbox 1,005', '#/inbox', null],
        ['Ungrouped 1,212', '#/ungrouped', null],
        ['Groups', '#/groups', 'page'],
        ['History', '#/history', null],
        ['Settings', '#/settings', null],
      ])
    },
  )

  it.each<[string, PageAddress]>([
    ['Inbox 1,005', { page: 'inbox' }],
    ['Ungrouped 1,212', { page: 'ungrouped' }],
    ['History', { page: 'history', postId: 12 }],
    ['Settings', { page: 'settings' }],
  ])('marks %s alone when it is the current page', (label, address) => {
    const marked = readLinks(address).filter(([, , current]) => current !== null)

    expect(marked.map(([text]) => text)).toEqual([label])
  })
})

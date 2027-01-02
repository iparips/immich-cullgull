import type { ReactNode } from 'react'
import type { PageAddress } from '../hooks/use-address'
import { Quantity } from '../quantity'

interface PageBarProps {
  address: PageAddress
  /** Of the lines in the Inbox. */
  inboxCount: number
  /** Of the photos in no group. */
  looseCount: number
}

/** A link to each page, with the current one marked. The page of a group counts as Groups. */
export function PageBar({ address, inboxCount, looseCount }: PageBarProps): ReactNode {
  const current = address.page === 'group' ? 'groups' : address.page
  const links = [
    { page: 'inbox', label: `Inbox ${Quantity.writeNumber(inboxCount)}` },
    { page: 'ungrouped', label: `Ungrouped ${Quantity.writeNumber(looseCount)}` },
    { page: 'groups', label: 'Groups' },
    { page: 'history', label: 'History' },
    { page: 'settings', label: 'Settings' },
  ]
  return (
    <nav aria-label="Pages">
      {links.map(({ page, label }) => (
        <a key={page} href={`#/${page}`} aria-current={page === current ? 'page' : undefined}>
          {label}
        </a>
      ))}
    </nav>
  )
}

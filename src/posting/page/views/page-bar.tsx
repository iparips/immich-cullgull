import type { ReactNode } from 'react'
import type { PageAddress } from '../hooks/use-address'
import { Quantity } from '../quantity'

interface PageBarProps {
  address: PageAddress
  /** Of the lines in the Inbox. */
  inboxCount: number
  /** Of the photos in no group. */
  looseCount: number
  queuedCount: number
  /** Whether the group that is open is queued. */
  isOpenQueued: boolean
}

/** A link to each page, with the current one marked. The page of a group counts as Queue or Groups. */
export function PageBar(props: PageBarProps): ReactNode {
  const { address, inboxCount, looseCount, queuedCount, isOpenQueued } = props
  const groupPage = isOpenQueued ? 'queue' : 'groups'
  const current = address.page === 'group' ? groupPage : address.page
  const links = [
    { page: 'inbox', label: `Inbox ${Quantity.writeNumber(inboxCount)}` },
    { page: 'ungrouped', label: `Ungrouped ${Quantity.writeNumber(looseCount)}` },
    { page: 'groups', label: 'Groups' },
    { page: 'queue', label: `Queue ${Quantity.writeNumber(queuedCount)}` },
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

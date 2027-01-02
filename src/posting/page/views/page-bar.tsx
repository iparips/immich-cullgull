import type { ReactNode } from 'react'
import type { PageAddress } from '../hooks/use-address'
import { Quantity } from '../quantity'

interface PageBarProps {
  address: PageAddress
  /** Of the photos in no group. */
  looseCount: number
}

/** A link to each page, with the current one marked. The page of a group counts as Groups. */
export function PageBar({ address, looseCount }: PageBarProps): ReactNode {
  const isUngrouped = address.page === 'ungrouped'
  return (
    <nav aria-label="Pages">
      <a href="#/ungrouped" aria-current={isUngrouped ? 'page' : undefined}>
        {`Ungrouped ${Quantity.writeNumber(looseCount)}`}
      </a>
      <a href="#/groups" aria-current={isUngrouped ? undefined : 'page'}>
        Groups
      </a>
    </nav>
  )
}

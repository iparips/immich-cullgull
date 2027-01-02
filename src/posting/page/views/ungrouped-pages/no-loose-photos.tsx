import type { ReactNode } from 'react'
import { Quantity } from '../../quantity'

interface NoLoosePhotosProps {
  groupCount: number
}

/** Leads on to Groups, once there is one to review. */
export function NoLoosePhotos({ groupCount }: NoLoosePhotosProps): ReactNode {
  return (
    <>
      <p>No photo is ungrouped. Press &quot;Refresh&quot; to read the album again.</p>
      {groupCount > 0 && (
        <a className="button main" href="#/groups">
          {`Review ${Quantity.write(groupCount, 'group')}`}
        </a>
      )}
    </>
  )
}

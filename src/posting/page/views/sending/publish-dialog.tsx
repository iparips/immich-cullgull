import type { ReactNode } from 'react'
import { useModal } from '../../../../shared/photo-grid'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { PageAccount, Publishing } from '../../hooks/sending/use-publishing'
import { Quantity } from '../../quantity'
import { ConfirmationLines } from './confirmation-lines'

interface PublishDialogProps {
  group: GroupView
  account: PageAccount
  limits: ServerLimits
  publishing: Publishing
}

/** Asks before a group goes out, since nothing can be taken back. */
export function PublishDialog(props: PublishDialogProps): ReactNode {
  const { group, account, limits, publishing } = props
  const { sentPhotos, cancel, confirm } = publishing
  const dialogRef = useModal()
  const place = `@${account.username} on ${account.server}`
  const heading = `Publish ${GroupContents.getTitle(group)} to ${place} now?`
  const publishedCount = sentPhotos.filter(({ earlierPosts }) => earlierPosts.length > 0).length
  const leftOutCount = group.photos.length - sentPhotos.length
  return (
    <dialog ref={dialogRef} className="publish-dialog" aria-label={heading} onClose={cancel}>
      <h2>{heading}</h2>
      <p>{`${Quantity.write(sentPhotos.length, 'photo')}, public`}</p>
      {publishedCount > 0 && <p>{ConfirmationLines.describePublished(publishedCount)}</p>}
      {leftOutCount > 0 && (
        <p data-warns="true">{ConfirmationLines.describeLeftOut(leftOutCount, limits)}</p>
      )}
      <div className="buttons">
        <button autoFocus onClick={cancel}>
          Cancel
        </button>
        <button className="main" onClick={() => confirm(account)}>
          Publish now
        </button>
      </div>
    </dialog>
  )
}

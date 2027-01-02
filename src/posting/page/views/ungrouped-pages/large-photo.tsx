import { type ReactNode, useState } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'
import { PostsApi } from '../../../page-api'
import { Quantity } from '../../quantity'

interface LargePhotoProps {
  photo: Photo
  /** Among the photos of the grid, from 1. */
  position: number
  count: number
  onMove: (step: -1 | 1) => void
  onClose: () => void
}

/** A modal keeps the grid behind it out of reach. */
const openAsModal = (dialog: HTMLDialogElement | null) => dialog?.showModal()

/** One photo over the whole window. The grid stays beneath, at its place. */
export function LargePhoto(props: LargePhotoProps): ReactNode {
  const { photo, position, count, onMove, onClose } = props
  return (
    <dialog ref={openAsModal} className="large-photo" aria-label="One photo" onClose={onClose}>
      <div className="large-photo-bar">
        <button onClick={onClose}>Back to the grid</button>
        <p>{`${Quantity.writeNumber(position)} of ${Quantity.writeNumber(count)}`}</p>
        <p className="quiet">{photo.fileName}</p>
      </div>
      <button aria-label="Photo before" disabled={position === 1} onClick={() => onMove(-1)}>
        ‹
      </button>
      <LargePicture key={photo.id} photo={photo} />
      <button aria-label="Photo after" disabled={position === count} onClick={() => onMove(1)}>
        ›
      </button>
    </dialog>
  )
}

function LargePicture({ photo }: { photo: Photo }): ReactNode {
  const [hasFailed, setHasFailed] = useState(false)
  if (hasFailed) return <p>The picture did not load. Reload the page.</p>
  return (
    <img
      src={PostsApi.getAlbumPhotoUrl(photo, 'preview')}
      alt={photo.fileName}
      onError={() => setHasFailed(true)}
    />
  )
}

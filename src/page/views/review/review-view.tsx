import { useReviewView } from '../../hooks/review/use-review-view'
import type { CullSession } from '../../session/cull-session'
import { ReviewCell } from './review-cell'

const NO_NAMES: string[] = []

interface ReviewViewProps {
  session: CullSession
  onClose: () => void
}

/** Every unpicked photo in the album, before they go to the trash. */
export function ReviewView({ session, onClose }: ReviewViewProps) {
  const review = useReviewView(session, onClose)
  const { otherAlbumNames, state } = session
  const shownIds = new Set(review.filter.shownIds)
  return (
    <>
      <div className="toolbar">
        <button onClick={onClose}>Back to the grid (Esc)</button>
        <button
          className="delete"
          disabled={review.blocker !== null}
          onClick={() => void session.trashSelection(review.selectedIds)}
        >
          Move {review.selectedIds.length} photos to the trash
        </button>
        {review.blocker && <span className="blocker">{review.blocker}</span>}
        <button aria-pressed={review.filter.isOnlyInOthers} onClick={review.filter.toggle}>
          {review.inOthersCount} of them in other albums
        </button>
      </div>
      <p className="advice">
        Trashing a photo removes it from every album. Click a photo, or press Space, to leave it
        out.
      </p>
      <ul className="grid" ref={review.list.listRef} onClick={review.handleClick}>
        {state.album.photos
          .filter(({ id }) => shownIds.has(id))
          .map((photo) => (
            <ReviewCell
              key={photo.id}
              photo={photo}
              otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
              isLeftOut={review.leftOutIds.has(photo.id)}
              isFocused={photo.id === review.list.focusedId}
            />
          ))}
      </ul>
    </>
  )
}

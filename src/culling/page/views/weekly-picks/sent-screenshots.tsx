import type { Photo } from '../../../../shared/wire/models/photo'
import { useFocusAfterLarge } from '../../hooks/weekly-picks/use-focus-after-large'
import { type DraftProps, SentScreenshot } from './sent-screenshot'

interface SentScreenshotsProps extends DraftProps {
  screenshots: readonly Photo[]
  /** Shown alone, filling the column. All show when null. */
  largeId: string | null
  onEnlarge: (photoId: string | null) => void
}

export function SentScreenshots(props: SentScreenshotsProps) {
  const { session, screenshots, draft, onChange, largeId, onEnlarge } = props
  const listRef = useFocusAfterLarge(largeId)
  const large = screenshots.find(({ id }) => id === largeId)
  if (large) {
    return (
      <div className="large-screenshot">
        <button onClick={() => onEnlarge(null)}>All screenshots (Esc)</button>
        <SentScreenshot
          {...{ session, draft, onChange }}
          photo={large}
          onPress={() => onEnlarge(null)}
        />
      </div>
    )
  }
  return (
    <ul className="sent-screenshots" ref={listRef}>
      {screenshots.map((photo) => (
        <li key={photo.id} data-photo-id={photo.id}>
          <SentScreenshot
            {...{ session, photo, draft, onChange }}
            onPress={() => onEnlarge(photo.id)}
          />
        </li>
      ))}
    </ul>
  )
}

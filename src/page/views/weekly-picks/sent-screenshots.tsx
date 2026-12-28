import type { Photo } from '../../../wire/models/photo'
import type { WeeklyPicks } from '../../../wire/models/weekly-picks'
import { useFocusAfterLarge } from '../../hooks/weekly-picks/use-focus-after-large'
import type { CullSession } from '../../session/cull-session'
import { SentScreenshot } from './sent-screenshot'

interface SentScreenshotsProps {
  session: CullSession
  screenshots: readonly Photo[]
  /** Null while they are read, and the captions are left out. */
  weeklyPicks: WeeklyPicks | null
  /** Shown alone, filling the column. All show when null. */
  largeId: string | null
  onEnlarge: (photoId: string | null) => void
}

export function SentScreenshots(props: SentScreenshotsProps) {
  const { session, screenshots, weeklyPicks, largeId, onEnlarge } = props
  const listRef = useFocusAfterLarge(largeId)
  const large = screenshots.find(({ id }) => id === largeId)
  if (large) {
    return (
      <div className="large-screenshot">
        <button onClick={() => onEnlarge(null)}>All screenshots (Esc)</button>
        <SentScreenshot
          {...{ session, weeklyPicks }}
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
            {...{ session, photo, weeklyPicks }}
            onPress={() => onEnlarge(photo.id)}
          />
        </li>
      ))}
    </ul>
  )
}

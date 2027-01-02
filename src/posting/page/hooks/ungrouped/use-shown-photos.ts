import { useMemo, useState } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { PublishedPhoto } from '../../../wire/models/published-photo'
import type { PostsView } from '../../../wire/models/posts-view'

const NONE_SHOWN: readonly PublishedPhoto[] = []

export interface ShownPhotos {
  /** The loose ones, and the published ones among them while shown. Oldest first. */
  photos: readonly Photo[]
  /** When each published photo last went out, by its ID. Empty while they are not shown. */
  publishedTimes: ReadonlyMap<string, string>
  isPublishedShown: boolean
  showPublished: (isShown: boolean) => void
}

/** Memoised on the two lists, so that typing redraws no cell. */
export function useShownPhotos({ loosePhotos, publishedPhotos }: PostsView): ShownPhotos {
  const [isPublishedShown, showPublished] = useState(false)
  const published = isPublishedShown ? publishedPhotos : NONE_SHOWN
  const shown = useMemo(
    () => ({
      photos: orderByTimeTaken([...loosePhotos, ...published.map(({ photo }) => photo)]),
      publishedTimes: new Map(published.map(({ photo, publishedAt }) => [photo.id, publishedAt])),
    }),
    [loosePhotos, published],
  )
  return { ...shown, isPublishedShown, showPublished }
}

/** As the server orders each of the two lists. */
function orderByTimeTaken(photos: readonly Photo[]): readonly Photo[] {
  return photos.toSorted(
    (a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt) || a.id.localeCompare(b.id),
  )
}

import { GridListing, PhotoMonth } from '../photo-grid'
import { aPhoto } from './a-photo'

/** Photos of those IDs, under months that start at those places in the list. */
export function aGridListing(
  photoIds: readonly string[],
  monthStarts: readonly number[] = [],
): GridListing {
  const months = monthStarts.map((start) => new PhotoMonth(start, `Month at ${start}`))
  return new GridListing(
    photoIds.map((id) => aPhoto({ id })),
    months,
  )
}

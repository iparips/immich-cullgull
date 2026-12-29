import { GridListing } from '../page/hooks/grid/drawing/grid-listing'
import { PhotoMonth } from '../page/hooks/grid/drawing/photo-month'
import { aPhoto } from '../../shared/testUtils/a-photo'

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

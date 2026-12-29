import type { Photo } from '../../../shared/wire/models/photo'

/** Shown on a photo that is a favourite in Immich. */
export function FavouriteStar({ photo }: { photo: Photo }) {
  if (!photo.isFavourite) return null
  return (
    <span className="star" role="img" aria-label="Favourite" title="Favourite in Immich">
      ★
    </span>
  )
}

import { memo } from 'react'
import { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import { useScrollIntoView } from '../../hooks/use-scroll-into-view'
import { FavouriteStar } from '../favourite-star'
import { OtherAlbums } from '../other-albums'

interface ReviewCellProps {
  photo: Photo
  otherNames: string[] | null
  isLeftOut: boolean
  isFocused: boolean
}

/** Its clicks are handled by ReviewView, as AlbumCell's are by AlbumGrid. */
export const ReviewCell = memo(function ReviewCell(props: ReviewCellProps) {
  const { photo, isLeftOut } = props
  const ref = useScrollIntoView(props.isFocused)
  return (
    <li
      ref={ref}
      className={isLeftOut ? 'cell left-out' : 'cell'}
      data-photo-id={photo.id}
      aria-current={props.isFocused}
    >
      <img alt={photo.fileName} src={PageApi.getImageUrl(photo, 'thumbnail')} loading="lazy" />
      <button aria-pressed={isLeftOut}>{isLeftOut ? 'Staying in the album' : 'Leave out'}</button>
      <p className="file-name">
        <FavouriteStar photo={photo} /> {photo.fileName}
        {photo.isVideo && ' (video)'}
      </p>
      <OtherAlbums names={props.otherNames} />
    </li>
  )
})

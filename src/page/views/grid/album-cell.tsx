import { memo } from 'react'
import { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import { useScrollIntoView } from '../../hooks/use-scroll-into-view'
import { OtherAlbums } from '../other-albums'

export interface AlbumCellProps {
  photo: Photo
  otherNames: string[] | null
  /** Null when the photo is in no group. */
  groupNumber: number | null
  isInCurrentGroup: boolean
  isPicked: boolean
  isSelected: boolean
  isFocused: boolean
}

/** Its clicks are handled by AlbumGrid, so that an album of thousands redraws only what changed. */
export const AlbumCell = memo(function AlbumCell(props: AlbumCellProps) {
  const { photo, groupNumber, isPicked, isSelected } = props
  const ref = useScrollIntoView(props.isFocused)
  return (
    <li
      ref={ref}
      data-photo-id={photo.id}
      aria-current={props.isFocused}
      aria-selected={isSelected}
      className={props.isInCurrentGroup ? 'cell in-group' : 'cell'}
    >
      <img src={PageApi.getImageUrl(photo, 'thumbnail')} alt={photo.fileName} loading="lazy" />
      <div className="marks">
        <button data-action="pick" aria-pressed={isPicked}>
          {isPicked ? 'Picked' : 'Pick'}
        </button>
        {groupNumber !== null && <button data-action="group">Group {groupNumber}</button>}
        {photo.isVideo && <span>Video</span>}
      </div>
      <p className="file-name">{photo.fileName}</p>
      <OtherAlbums names={props.otherNames} />
    </li>
  )
})

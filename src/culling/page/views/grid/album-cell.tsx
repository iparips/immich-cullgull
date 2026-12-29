import { memo } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { GridImageSize } from '../../hooks/grid/thumbnails/thumbnail-size'
import { CopyNameButton } from '../copy-name-button'
import { FavouriteStar } from '../favourite-star'
import { FileSize } from '../file-size'
import { GroupColour } from '../group-colour'
import { MarkButtons } from '../mark-buttons'
import { CellImage } from './cell-image'

export interface AlbumCellProps {
  photo: Photo
  /** Null when the photo is in no group. */
  groupNumber: number | null
  isInCurrentGroup: boolean
  isPicked: boolean
  isCulled: boolean
  isSelected: boolean
  isFocused: boolean
  imageSize: GridImageSize
}

function getClassName({ groupNumber, isInCurrentGroup, isCulled }: AlbumCellProps): string {
  const cell = isCulled ? 'cell culled' : 'cell'
  if (groupNumber === null) return cell
  const colour = GroupColour.getClassName(groupNumber - 1)
  return `${cell} grouped ${colour}${isInCurrentGroup ? ' in-group' : ''}`
}

/** Its clicks are handled by AlbumGrid, so that an album of thousands redraws only what changed. */
export const AlbumCell = memo(function AlbumCell(props: AlbumCellProps) {
  const { photo, groupNumber, isPicked, isCulled, isSelected, imageSize } = props
  return (
    <li
      data-photo-id={photo.id}
      aria-current={props.isFocused}
      aria-selected={isSelected}
      className={getClassName(props)}
    >
      <CellImage photo={photo} imageSize={imageSize} />
      <div className="marks">
        <MarkButtons isPicked={isPicked} isCulled={isCulled} />
        {groupNumber !== null && (
          <button data-action="group" className="group-label">
            Group {groupNumber}
          </button>
        )}
        <FavouriteStar photo={photo} />
        {photo.isVideo && <span>Video</span>}
      </div>
      <p className="file-name">
        <span title={photo.fileName}>{photo.fileName}</span>
        <CopyNameButton fileName={photo.fileName} />
      </p>
      {photo.fileSizeBytes !== null && <FileSize bytes={photo.fileSizeBytes} />}
    </li>
  )
})

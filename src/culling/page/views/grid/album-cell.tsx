import { memo } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'
import { PhotoCell, type PhotoCellState } from '../../../../shared/photo-grid'
import { PageApi } from '../../../page-api'
import { CopyNameButton } from '../copy-name-button'
import { FavouriteStar } from '../favourite-star'
import { FileSize } from '../file-size'
import { GroupColour } from '../group-colour'
import { MarkButtons } from '../mark-buttons'

interface AlbumCellProps extends PhotoCellState {
  photo: Photo
  /** Null when the photo is in no group. */
  groupNumber: number | null
  isInCurrentGroup: boolean
  isPicked: boolean
  isCulled: boolean
}

function getClassNames(props: AlbumCellProps): readonly string[] {
  const { groupNumber, isInCurrentGroup, isCulled } = props
  const culled = isCulled ? ['culled'] : []
  if (groupNumber === null) return culled
  const colour = GroupColour.getClassName(groupNumber - 1)
  return [...culled, 'grouped', colour, ...(isInCurrentGroup ? ['in-group'] : [])]
}

/** Its clicks are handled by AlbumGrid, so that an album of thousands redraws only what changed. */
export const AlbumCell = memo(function AlbumCell(props: AlbumCellProps) {
  const { photo, groupNumber, isPicked, isCulled, isSelected, isFocused, imageSize } = props
  return (
    <PhotoCell
      {...{ photo, isSelected, isFocused, imageSize }}
      getImageUrlFn={PageApi.getImageUrl}
      classNames={getClassNames(props)}
    >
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
    </PhotoCell>
  )
})

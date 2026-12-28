import { memo } from 'react'
import { PageApi } from '../../../page-api'
import type { NamedAlbum } from '../../../wire/models/album-summary'
import type { Photo } from '../../../wire/models/photo'
import { CopyNameButton } from '../copy-name-button'
import { FavouriteStar } from '../favourite-star'
import { GroupColour } from '../group-colour'
import { MarkButtons } from '../mark-buttons'
import { CardAlbums } from './card-albums'
import { FileSize } from './file-size'

export interface AlbumCellProps {
  photo: Photo
  otherAlbums: readonly NamedAlbum[] | null
  /** Null when the photo is in no group. */
  groupNumber: number | null
  isInCurrentGroup: boolean
  isPicked: boolean
  isCulled: boolean
  isSelected: boolean
  isFocused: boolean
}

function getClassName({ groupNumber, isInCurrentGroup, isCulled }: AlbumCellProps): string {
  const cell = isCulled ? 'cell culled' : 'cell'
  if (groupNumber === null) return cell
  const colour = GroupColour.getClassName(groupNumber - 1)
  return `${cell} grouped ${colour}${isInCurrentGroup ? ' in-group' : ''}`
}

/** The browser would go on loading it, holding up the thumbnails now on screen. */
function cancelLoadOnRemoval(image: HTMLImageElement) {
  return () => image.removeAttribute('src')
}

/** Its clicks are handled by AlbumGrid, so that an album of thousands redraws only what changed. */
export const AlbumCell = memo(function AlbumCell(props: AlbumCellProps) {
  const { photo, groupNumber, isPicked, isCulled, isSelected } = props
  return (
    <li
      data-photo-id={photo.id}
      aria-current={props.isFocused}
      aria-selected={isSelected}
      className={getClassName(props)}
    >
      <img
        ref={cancelLoadOnRemoval}
        src={PageApi.getImageUrl(photo, 'thumbnail')}
        alt={photo.fileName}
        loading="lazy"
        // A press that moves slightly would start a drag, and the click would be lost.
        draggable={false}
      />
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
      <CardAlbums albums={props.otherAlbums} />
    </li>
  )
})

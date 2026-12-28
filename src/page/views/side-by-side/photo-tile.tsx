import type { FullSizeLoader } from '../../../compare'
import { PageApi } from '../../../page-api'
import type { NamedAlbum } from '../../../wire/models/album-summary'
import type { Photo } from '../../../wire/models/photo'
import { useCanvasLayers } from '../../hooks/use-canvas-layers'
import { CopyNameButton } from '../copy-name-button'
import { FavouriteStar } from '../favourite-star'
import { MarkButtons } from '../mark-buttons'
import { OtherAlbums } from '../other-albums'
import { FavouriteButton } from './favourite-button'

type FullSizeStatus = ReturnType<FullSizeLoader['getStatus']>

const STATUS_LABELS: Record<FullSizeStatus, string | null> = {
  loading: null,
  ready: null,
  reduced: 'Reduced detail',
  'preview-only': 'Preview size only',
  failed: 'Full size failed to load',
}
const REDUCED_HINT = 'Cull or take out some photos to see the rest sharper'

interface PhotoTileProps {
  photo: Photo
  loader: FullSizeLoader
  otherAlbums: readonly NamedAlbum[] | null
  isPicked: boolean
  isCulled: boolean
  isToArchive: boolean
  isFocused: boolean
  /** False where the menu above holds them. */
  hasMarkButtons: boolean
}

/** One photo, alone or beside others. useViewport places its layers. */
export function PhotoTile(props: PhotoTileProps) {
  const { photo, loader, otherAlbums, isPicked, isCulled } = props
  const canvasesRef = useCanvasLayers(loader.getDecoded(photo.id))
  const status = loader.getStatus(photo.id)
  const label = STATUS_LABELS[status]
  return (
    <li
      className={`tile${isPicked ? ' picked' : ''}${isCulled ? ' culled' : ''}`}
      data-photo-id={photo.id}
      aria-current={props.isFocused}
    >
      <div className="stage">
        <img src={PageApi.getImageUrl(photo, 'preview')} alt={photo.fileName} draggable={false} />
        <div ref={canvasesRef} />
      </div>
      <div className="caption">
        {props.hasMarkButtons ? (
          <>
            <MarkButtons isPicked={isPicked} isCulled={isCulled} />
            <FavouriteButton isFavourite={photo.isFavourite} />
            <button data-action="archive" title="Shift+A">
              Archive
            </button>
          </>
        ) : (
          <FavouriteStar photo={photo} />
        )}
        {props.isToArchive && <span className="to-archive">To archive</span>}
        <span title={photo.fileName}>{photo.fileName}</span>
        <CopyNameButton fileName={photo.fileName} />
        {label && (
          <span className="status" title={status === 'reduced' ? REDUCED_HINT : label}>
            {label}
          </span>
        )}
      </div>
      <div className="albums">
        <OtherAlbums albums={otherAlbums} />
      </div>
    </li>
  )
}

import type { FullSizeLoader } from '../../../compare'
import { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import { useCanvasLayers } from '../../hooks/use-canvas-layers'
import { FavouriteStar } from '../favourite-star'
import { OtherAlbums } from '../other-albums'

type FullSizeStatus = ReturnType<FullSizeLoader['getStatus']>

const STATUS_LABELS: Record<FullSizeStatus, string | null> = {
  loading: null,
  ready: null,
  reduced: 'Reduced detail',
  'preview-only': 'Preview size only',
  failed: 'Full size failed to load',
}
const REDUCED_HINT = 'Hide some photos to see the rest sharper'

interface PhotoTileProps {
  photo: Photo
  loader: FullSizeLoader
  otherNames: string[] | null
  isPicked: boolean
  isFocused: boolean
}

/** One photo in the side-by-side view. useViewport places its layers. */
export function PhotoTile({ photo, loader, otherNames, isPicked, isFocused }: PhotoTileProps) {
  const canvasesRef = useCanvasLayers(loader.getDecoded(photo.id))
  const status = loader.getStatus(photo.id)
  const label = STATUS_LABELS[status]
  return (
    <li
      className={isPicked ? 'tile picked' : 'tile'}
      data-photo-id={photo.id}
      aria-current={isFocused}
    >
      <div className="stage">
        <img src={PageApi.getImageUrl(photo, 'preview')} alt={photo.fileName} draggable={false} />
        <div ref={canvasesRef} />
      </div>
      <div className="caption">
        <button data-action="pick" aria-pressed={isPicked}>
          {isPicked ? 'Picked' : 'Pick'}
        </button>
        <FavouriteStar photo={photo} />
        <span title={photo.fileName}>{photo.fileName}</span>
        {label && (
          <span className="status" title={status === 'reduced' ? REDUCED_HINT : label}>
            {label}
          </span>
        )}
      </div>
      <div className="albums" title={otherNames?.join(', ')}>
        <OtherAlbums names={otherNames} />
      </div>
    </li>
  )
}

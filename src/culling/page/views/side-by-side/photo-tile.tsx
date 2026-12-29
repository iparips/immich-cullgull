import type { FullSizeLoader } from '../../../compare'
import { PageApi } from '../../../page-api'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { Photo } from '../../../../shared/wire/models/photo'
import { useCanvasLayers } from '../../hooks/use-canvas-layers'
import { usePreviewReload } from '../../hooks/use-preview-reload'
import { CopyNameButton } from '../copy-name-button'
import { DateTaken } from '../date-taken'
import { FavouriteStar } from '../favourite-star'
import { FileSize } from '../file-size'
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
  isFocused: boolean
  /** False where the menu above holds them. */
  hasMarkButtons: boolean
}

function getClassName({ photo, isPicked, isCulled }: PhotoTileProps): string {
  const marks = [isPicked && 'picked', isCulled && 'culled', photo.isFavourite && 'starred']
  return ['tile', ...marks.filter(Boolean)].join(' ')
}

/** One photo, alone or beside others. useViewport places its layers. */
export function PhotoTile(props: PhotoTileProps) {
  const { photo, loader, otherAlbums, isPicked, isCulled } = props
  const canvasesRef = useCanvasLayers(loader.getDecoded(photo.id))
  const { previewRef, reload, handleError } = usePreviewReload()
  const status = loader.getStatus(photo.id)
  const label = STATUS_LABELS[status]
  const retry = () => {
    reload()
    loader.retry(photo.id)
  }
  return (
    <li className={getClassName(props)} data-photo-id={photo.id} aria-current={props.isFocused}>
      <div className="stage">
        <img
          ref={previewRef}
          src={PageApi.getImageUrl(photo, 'preview')}
          alt={photo.fileName}
          draggable={false}
          onError={handleError}
        />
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
        <span title={photo.fileName}>{photo.fileName}</span>
        <CopyNameButton fileName={photo.fileName} />
        {label && (
          <span className="status" title={status === 'reduced' ? REDUCED_HINT : label}>
            {label}
          </span>
        )}
        {status === 'failed' && <button onClick={retry}>Try again</button>}
      </div>
      <div className="albums">
        <DateTaken photo={photo} />
        {photo.fileSizeBytes !== null && <FileSize bytes={photo.fileSizeBytes} />}
        <OtherAlbums albums={otherAlbums} />
      </div>
    </li>
  )
}

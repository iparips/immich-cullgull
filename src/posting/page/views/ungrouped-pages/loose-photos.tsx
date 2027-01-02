import type { ReactNode } from 'react'
import { PhotoGrid, type ThumbnailSize } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { UngroupedGrid } from '../../hooks/ungrouped/use-ungrouped-grid'
import { LargePhoto } from './large-photo'
import { LoosePhotoCell } from './loose-photo-cell'

/** The cell's own edges, since nothing is said under its picture. */
const LABELS_HEIGHT = 16

interface LoosePhotosProps {
  photos: readonly Photo[]
  ungrouped: UngroupedGrid
  thumbnailSize: ThumbnailSize
}

/** The grid of loose photos, and the one shown large over it. */
export function LoosePhotos({ photos, ungrouped, thumbnailSize }: LoosePhotosProps): ReactNode {
  const { listing, grid, menu } = ungrouped
  const { list, selection } = grid
  const index = listing.photoIds.indexOf(list.focusedId ?? '')
  return (
    <>
      <PhotoGrid
        listRef={list.listRef}
        listing={listing}
        selectedIds={selection.selectedIds}
        focusedId={list.focusedId}
        returnPlace={grid.returnPlace}
        thumbnailSize={thumbnailSize}
        labelsHeight={LABELS_HEIGHT}
        renderCellFn={(photo, cell) => <LoosePhotoCell photo={photo} {...cell} />}
        onClick={list.buildClickHandler((photoId, _, isShifted) =>
          isShifted ? selection.selectTo(photoId) : selection.toggle(photoId),
        )}
        onDoubleClick={list.buildClickHandler(ungrouped.openLarge)}
        onContextMenu={menu.handleContextMenu}
      />
      {ungrouped.isLarge && (
        <LargePhoto
          photo={photos[index]}
          position={index + 1}
          count={photos.length}
          onMove={ungrouped.moveLarge}
          onClose={ungrouped.closeLarge}
        />
      )}
    </>
  )
}

import type { ReactNode } from 'react'
import { PhotoGrid, type ThumbnailSize } from '../../../../shared/photo-grid'
import type { ShownPhotos } from '../../hooks/ungrouped/use-shown-photos'
import type { UngroupedGrid } from '../../hooks/ungrouped/use-ungrouped-grid'
import type { ZonedTimes } from '../../zoned-times'
import { LargePhoto } from './large-photo'
import { LoosePhotoCell } from './loose-photo-cell'

/** The cell's own edges. */
const EDGES_HEIGHT = 16
/** Of the two lines that the day and its zone take under the smallest picture. */
const DAY_HEIGHT = 34

interface LoosePhotosProps {
  shown: ShownPhotos
  ungrouped: UngroupedGrid
  thumbnailSize: ThumbnailSize
  times: ZonedTimes
}

/** The grid of loose photos, and the one shown large over it. */
export function LoosePhotos(props: LoosePhotosProps): ReactNode {
  const { shown, ungrouped, thumbnailSize, times } = props
  const { photos, publishedTimes } = shown
  const { listing, grid, menu } = ungrouped
  const { list, selection } = grid
  const describeDay = (photoId: string) => {
    const publishedAt = publishedTimes.get(photoId)
    return publishedAt === undefined ? null : `Published ${times.writeDay(publishedAt)}`
  }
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
        labelsHeight={EDGES_HEIGHT + (publishedTimes.size > 0 ? DAY_HEIGHT : 0)}
        renderCellFn={(photo, cell) => (
          <LoosePhotoCell photo={photo} publishedDay={describeDay(photo.id)} {...cell} />
        )}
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

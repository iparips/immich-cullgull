import {
  type ComponentProps,
  type CSSProperties,
  Fragment,
  type ReactNode,
  type RefObject,
  useMemo,
} from 'react'
import type { Photo } from '../wire/models/photo'
import { MonthHeading } from './cells/month-heading'
import type { PhotoCellState } from './cells/photo-cell'
import type { DrawnPhotos } from './drawing/drawn-photos'
import type { GridListing } from './drawing/grid-listing'
import type { GridPlace } from './drawing/grid-place'
import { GridRows } from './drawing/grid-rows'
import { useDrawnPhotos } from './drawing/use-drawn-photos'
import type { ThumbnailSize } from './thumbnails/thumbnail-size'

/** By the place in the list of each month's first photo. */
function getMonthLabels({ months }: GridListing): Map<number, string> {
  return new Map(months.map(({ start, label }) => [start, label]))
}

function getListStyle(
  { heightAbove, heightBelow }: DrawnPhotos,
  { imageHeight, columnWidth }: ThumbnailSize,
  cellHeight: number,
): CSSProperties {
  return {
    rowGap: GridRows.GAP,
    '--cell-height': `${cellHeight}px`,
    '--image-height': `${imageHeight}px`,
    '--column-width': `${columnWidth}px`,
    '--heading-height': `${GridRows.HEADING_HEIGHT}px`,
    '--height-above': `${heightAbove}px`,
    '--height-below': `${heightBelow}px`,
  } as CSSProperties
}

export interface PhotoGridProps extends Pick<
  ComponentProps<'ul'>,
  'onClick' | 'onDoubleClick' | 'onContextMenu'
> {
  listRef: RefObject<HTMLUListElement | null>
  listing: GridListing
  selectedIds: ReadonlySet<string>
  focusedId: string | null
  returnPlace: GridPlace | null
  thumbnailSize: ThumbnailSize
  /** The room under each picture for what the page says there, with the cell's own edges. */
  labelsHeight: number
  /** Draws a PhotoCell with what the page shows of the photo. */
  renderCellFn: (photo: Photo, cell: PhotoCellState) => ReactNode
}

/** The photos near the window, under their months. It leaves room for the others. */
export function PhotoGrid({
  listRef,
  listing,
  selectedIds,
  focusedId,
  returnPlace,
  thumbnailSize,
  labelsHeight,
  renderCellFn,
  ...listProps
}: PhotoGridProps) {
  const monthLabels = useMemo(() => getMonthLabels(listing), [listing])
  const drawn = useDrawnPhotos(listRef, listing, focusedId, returnPlace)
  const imageSize = thumbnailSize.getImageSize(window.devicePixelRatio)
  const style = getListStyle(drawn, thumbnailSize, thumbnailSize.getCellHeight(labelsHeight))
  return (
    <ul className="grid" ref={listRef} style={style} {...listProps}>
      {listing.photos.slice(drawn.start, drawn.end).map((photo, index) => {
        const monthLabel = monthLabels.get(drawn.start + index)
        return (
          <Fragment key={photo.id}>
            {monthLabel !== undefined && <MonthHeading label={monthLabel} />}
            {renderCellFn(photo, {
              isSelected: selectedIds.has(photo.id),
              isFocused: photo.id === focusedId,
              imageSize,
            })}
          </Fragment>
        )
      })}
    </ul>
  )
}

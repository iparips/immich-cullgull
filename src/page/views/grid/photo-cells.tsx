import { type ComponentProps, type CSSProperties, Fragment, type RefObject, useMemo } from 'react'
import type { CullState } from '../../../culling'
import type { DrawnPhotos } from '../../hooks/grid/drawing/drawn-photos'
import type { GridListing } from '../../hooks/grid/drawing/grid-listing'
import type { GridPlace } from '../../hooks/grid/drawing/grid-place'
import { GridRows } from '../../hooks/grid/drawing/grid-rows'
import { useDrawnPhotos } from '../../hooks/grid/drawing/use-drawn-photos'
import type { ThumbnailSize } from '../../hooks/grid/thumbnails/thumbnail-size'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'
import { MonthHeading } from './month-heading'

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

/** By the place in the list of each month's first photo. */
function getMonthLabels({ months }: GridListing): Map<number, string> {
  return new Map(months.map(({ start, label }) => [start, label]))
}

function getListStyle(
  { heightAbove, heightBelow }: DrawnPhotos,
  { cellHeight, imageHeight, columnWidth }: ThumbnailSize,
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

interface PhotoCellsProps extends Pick<
  ComponentProps<'ul'>,
  'onClick' | 'onDoubleClick' | 'onContextMenu'
> {
  session: CullSession
  listRef: RefObject<HTMLUListElement | null>
  listing: GridListing
  selectedIds: ReadonlySet<string>
  focusedId: string | null
  returnPlace: GridPlace | null
  thumbnailSize: ThumbnailSize
}

export function PhotoCells({
  session,
  listRef,
  listing,
  selectedIds,
  focusedId,
  returnPlace,
  thumbnailSize,
  ...listProps
}: PhotoCellsProps) {
  const { state } = session
  const monthLabels = useMemo(() => getMonthLabels(listing), [listing])
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  const drawn = useDrawnPhotos(listRef, listing, focusedId, returnPlace)
  const imageSize = thumbnailSize.getImageSize(window.devicePixelRatio)
  return (
    <ul className="grid" ref={listRef} style={getListStyle(drawn, thumbnailSize)} {...listProps}>
      {listing.photos.slice(drawn.start, drawn.end).map((photo, index) => {
        const monthLabel = monthLabels.get(drawn.start + index)
        const groupIndex = groupIndexes.get(photo.id) ?? null
        return (
          <Fragment key={photo.id}>
            {monthLabel !== undefined && <MonthHeading label={monthLabel} />}
            <AlbumCell
              photo={photo}
              groupNumber={groupIndex === null ? null : groupIndex + 1}
              isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
              isPicked={state.album.pickedIds.has(photo.id)}
              isCulled={state.album.culledIds.has(photo.id)}
              isSelected={selectedIds.has(photo.id)}
              isFocused={photo.id === focusedId}
              imageSize={imageSize}
            />
          </Fragment>
        )
      })}
    </ul>
  )
}

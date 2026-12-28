import { type ComponentProps, type CSSProperties, Fragment, type RefObject, useMemo } from 'react'
import type { CullState } from '../../../culling'
import type { NamedAlbum } from '../../../wire/models/album-summary'
import type { DrawnPhotos } from '../../hooks/grid/drawing/drawn-photos'
import type { GridListing } from '../../hooks/grid/drawing/grid-listing'
import type { GridPlace } from '../../hooks/grid/drawing/grid-place'
import { GridRows } from '../../hooks/grid/drawing/grid-rows'
import { useDrawnPhotos } from '../../hooks/grid/drawing/use-drawn-photos'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'
import { MonthHeading } from './month-heading'

const NO_ALBUMS: readonly NamedAlbum[] = []

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

/** By the place in the list of each month's first photo. */
function getMonthLabels({ months }: GridListing): Map<number, string> {
  return new Map(months.map(({ start, label }) => [start, label]))
}

function getListStyle({ heightAbove, heightBelow }: DrawnPhotos): CSSProperties {
  return {
    rowGap: GridRows.GAP,
    '--cell-height': `${GridRows.CELL_HEIGHT}px`,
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
}

export function PhotoCells({
  session,
  listRef,
  listing,
  selectedIds,
  focusedId,
  returnPlace,
  ...listProps
}: PhotoCellsProps) {
  const { state, otherAlbums } = session
  const monthLabels = useMemo(() => getMonthLabels(listing), [listing])
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  const drawn = useDrawnPhotos(listRef, listing, focusedId, returnPlace)
  return (
    <ul className="grid" ref={listRef} style={getListStyle(drawn)} {...listProps}>
      {listing.photos.slice(drawn.start, drawn.end).map((photo, index) => {
        const monthLabel = monthLabels.get(drawn.start + index)
        const groupIndex = groupIndexes.get(photo.id) ?? null
        return (
          <Fragment key={photo.id}>
            {monthLabel !== undefined && <MonthHeading label={monthLabel} />}
            <AlbumCell
              photo={photo}
              otherAlbums={otherAlbums && (otherAlbums[photo.id] ?? NO_ALBUMS)}
              groupNumber={groupIndex === null ? null : groupIndex + 1}
              isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
              isPicked={state.album.pickedIds.has(photo.id)}
              isCulled={state.album.culledIds.has(photo.id)}
              isToArchive={state.album.toArchiveIds.has(photo.id)}
              isSelected={selectedIds.has(photo.id)}
              isFocused={photo.id === focusedId}
            />
          </Fragment>
        )
      })}
    </ul>
  )
}

import { type ComponentProps, type CSSProperties, type RefObject, useMemo } from 'react'
import type { CullState } from '../../../culling'
import type { Photo } from '../../../wire/models/photo'
import type { DrawnPhotos } from '../../hooks/grid/drawing/drawn-photos'
import type { GridPlace } from '../../hooks/grid/drawing/grid-place'
import { GridRows } from '../../hooks/grid/drawing/grid-rows'
import { useDrawnPhotos } from '../../hooks/grid/drawing/use-drawn-photos'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'

const NO_NAMES: string[] = []

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

function getListStyle({ heightAbove, heightBelow }: DrawnPhotos): CSSProperties {
  return {
    gridAutoRows: GridRows.CELL_HEIGHT,
    rowGap: GridRows.GAP,
    '--height-above': `${heightAbove}px`,
    '--height-below': `${heightBelow}px`,
  } as CSSProperties
}

interface PhotoCellsProps extends Pick<ComponentProps<'ul'>, 'onClick' | 'onDoubleClick'> {
  session: CullSession
  listRef: RefObject<HTMLUListElement | null>
  listed: readonly Photo[]
  photoIds: readonly string[]
  selectedIds: ReadonlySet<string>
  focusedId: string | null
  returnPlace: GridPlace | null
}

export function PhotoCells({
  session,
  listRef,
  listed,
  photoIds,
  selectedIds,
  focusedId,
  returnPlace,
  ...listProps
}: PhotoCellsProps) {
  const { state, otherAlbumNames } = session
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  const drawn = useDrawnPhotos(listRef, photoIds, focusedId, returnPlace)
  return (
    <ul className="grid" ref={listRef} style={getListStyle(drawn)} {...listProps}>
      {listed.slice(drawn.start, drawn.end).map((photo) => {
        const groupIndex = groupIndexes.get(photo.id) ?? null
        return (
          <AlbumCell
            key={photo.id}
            photo={photo}
            otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
            groupNumber={groupIndex === null ? null : groupIndex + 1}
            isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
            isPicked={state.album.pickedIds.has(photo.id)}
            isCulled={state.album.culledIds.has(photo.id)}
            isToArchive={state.album.toArchiveIds.has(photo.id)}
            isSelected={selectedIds.has(photo.id)}
            isFocused={photo.id === focusedId}
          />
        )
      })}
    </ul>
  )
}

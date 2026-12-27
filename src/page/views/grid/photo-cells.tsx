import { type ComponentProps, useMemo } from 'react'
import type { CullState } from '../../../culling'
import type { Photo } from '../../../wire/models/photo'
import { GridRows } from '../../hooks/grid/drawing/grid-rows'
import { useGrowingCount } from '../../hooks/grid/use-growing-count'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'

const NO_NAMES: string[] = []
const ROW_STYLE = { gridAutoRows: GridRows.CELL_HEIGHT, rowGap: GridRows.GAP }

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

interface PhotoCellsProps extends Pick<ComponentProps<'ul'>, 'ref' | 'onClick' | 'onDoubleClick'> {
  session: CullSession
  listed: readonly Photo[]
  selectedIds: ReadonlySet<string>
  focusedId: string | null
}

/** The focused photo is drawn at once, however far down it is, so that it can scroll into view. */
export function PhotoCells({
  session,
  listed,
  selectedIds,
  focusedId,
  ...listProps
}: PhotoCellsProps) {
  const { state, otherAlbumNames } = session
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  const count = useGrowingCount(listed.length)
  const focusedIndex = listed.findIndex(({ id }) => id === focusedId)
  return (
    <ul className="grid" style={ROW_STYLE} {...listProps}>
      {listed.slice(0, Math.max(count, focusedIndex + 1)).map((photo) => {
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

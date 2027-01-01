import { useMemo } from 'react'
import type { CullState } from '../../../rules'
import { type PhotoCellState, PhotoGrid, type PhotoGridProps } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { AlbumCell } from './album-cell'

/** Three lines of labels, the most a photo has in the narrowest cell, and the cell's own edges. */
const LABELS_HEIGHT = 144

function getGroupIndexes({ groups }: CullState): Map<string, number> {
  return new Map(groups.flatMap(({ photoIds }, index) => photoIds.map((id) => [id, index])))
}

interface PhotoCellsProps extends Omit<PhotoGridProps, 'labelsHeight' | 'renderCellFn'> {
  session: CullSession
}

export function PhotoCells({ session, ...gridProps }: PhotoCellsProps) {
  const { state } = session
  const groupIndexes = useMemo(() => getGroupIndexes(state), [state])
  const renderCell = (photo: Photo, cell: PhotoCellState) => {
    const groupIndex = groupIndexes.get(photo.id) ?? null
    return (
      <AlbumCell
        photo={photo}
        groupNumber={groupIndex === null ? null : groupIndex + 1}
        isInCurrentGroup={groupIndex !== null && groupIndex === state.currentIndex}
        isPicked={state.album.pickedIds.has(photo.id)}
        isCulled={state.album.culledIds.has(photo.id)}
        {...cell}
      />
    )
  }
  return <PhotoGrid {...gridProps} labelsHeight={LABELS_HEIGHT} renderCellFn={renderCell} />
}

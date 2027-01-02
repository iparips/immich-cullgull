import { memo } from 'react'
import { PhotoCell, type PhotoCellState } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import { PostsApi } from '../../../page-api'

interface LoosePhotoCellProps extends PhotoCellState {
  photo: Photo
  /** Such as Published 12 March 2026 Europe/Paris. Null for one that never was. */
  publishedDay: string | null
}

/** In memo, so that a grid of thousands redraws only what changed. */
export const LoosePhotoCell = memo(function LoosePhotoCell(props: LoosePhotoCellProps) {
  const { publishedDay, ...cell } = props
  return (
    <PhotoCell {...cell} getImageUrlFn={PostsApi.getAlbumPhotoUrl}>
      {publishedDay !== null && (
        <span className="published-day" title={publishedDay}>
          {publishedDay}
        </span>
      )}
    </PhotoCell>
  )
})

import { memo } from 'react'
import { PhotoCell, type PhotoCellState } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import { PostsApi } from '../../../page-api'

interface LoosePhotoCellProps extends PhotoCellState {
  photo: Photo
}

/** In memo, so that a grid of thousands redraws only what changed. */
export const LoosePhotoCell = memo(function LoosePhotoCell(props: LoosePhotoCellProps) {
  return <PhotoCell {...props} getImageUrlFn={PostsApi.getAlbumPhotoUrl} />
})

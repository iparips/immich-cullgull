import type { ReactNode } from 'react'
import type { Photo } from '../../wire/models/photo'
import type { GridImageSize } from '../thumbnails/thumbnail-size'
import { CellImage, type GetImageUrlFn } from './cell-image'

/** What the grid knows of a photo it draws. */
export interface PhotoCellState {
  isSelected: boolean
  isFocused: boolean
  imageSize: GridImageSize
}

interface PhotoCellProps extends PhotoCellState {
  photo: Photo
  getImageUrlFn: GetImageUrlFn
  /** Added to the class every cell has. */
  classNames?: readonly string[]
  /** What the page says under the picture. */
  children?: ReactNode
}

/** The page's own cell wraps this in memo, so that a grid of thousands redraws only what changed. */
export function PhotoCell(props: PhotoCellProps) {
  const { photo, imageSize, getImageUrlFn, classNames = [], children } = props
  return (
    <li
      data-photo-id={photo.id}
      aria-current={props.isFocused}
      aria-selected={props.isSelected}
      className={['cell', ...classNames].join(' ')}
    >
      <CellImage photo={photo} imageSize={imageSize} getImageUrlFn={getImageUrlFn} />
      {children}
    </li>
  )
}

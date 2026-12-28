import { useState } from 'react'
import type { ThumbnailSize } from './thumbnail-size'
import { ThumbnailSizeRepository } from './thumbnail-size-repository'

export interface ThumbnailSizeState {
  size: ThumbnailSize
  changeSize: (size: ThumbnailSize) => void
}

/** Starts at the size stored, and stores each change. */
export function useThumbnailSize(): ThumbnailSizeState {
  const [size, setSize] = useState(() => ThumbnailSizeRepository.read())
  const changeSize = (newSize: ThumbnailSize) => {
    setSize(newSize)
    ThumbnailSizeRepository.save(newSize)
  }
  return { size, changeSize }
}

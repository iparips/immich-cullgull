import type { ReactNode } from 'react'
import { SizeSlider, type ThumbnailSizeState } from '../../../../shared/photo-grid'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import { RefreshButton } from '../group-pages/refresh-button'

interface UngroupedToolbarProps {
  posts: Posts
  selectedCount: number
  thumbnails: ThumbnailSizeState
}

/** Stays at the top of the window while the grid scrolls. */
export function UngroupedToolbar(props: UngroupedToolbarProps): ReactNode {
  const { posts, selectedCount, thumbnails } = props
  return (
    <div className="toolbar">
      {selectedCount > 0 && (
        <span className="quiet">{`${Quantity.writeNumber(selectedCount)} selected`}</span>
      )}
      <SizeSlider {...thumbnails} />
      <RefreshButton posts={posts} />
    </div>
  )
}

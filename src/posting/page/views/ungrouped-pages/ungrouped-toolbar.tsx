import type { ReactNode } from 'react'
import { SizeSlider, type ThumbnailSizeState } from '../../../../shared/photo-grid'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import { RefreshButton } from '../group-pages/refresh-button'

interface UngroupedToolbarProps {
  posts: Posts
  selectedCount: number
  isChanging: boolean
  thumbnails: ThumbnailSizeState
  /** Null when no group can be made now. */
  onGroup: (() => void) | null
}

/** Stays at the top of the window while the grid scrolls. */
export function UngroupedToolbar(props: UngroupedToolbarProps): ReactNode {
  const { posts, selectedCount, isChanging, thumbnails, onGroup } = props
  const hasSelected = selectedCount > 0
  return (
    <div className="toolbar">
      <button disabled={onGroup === null} onClick={onGroup ?? undefined}>
        {hasSelected ? `Group ${Quantity.write(selectedCount, 'photo')}` : 'Group'} <kbd>G</kbd>
      </button>
      {hasSelected && (
        <span className="quiet">{`${Quantity.writeNumber(selectedCount)} selected`}</span>
      )}
      <SizeSlider {...thumbnails} />
      <RefreshButton posts={posts} isDisabled={isChanging} />
    </div>
  )
}

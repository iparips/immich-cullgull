import type { ReactNode } from 'react'
import { SizeSlider, type ThumbnailSizeState } from '../../../../shared/photo-grid'
import type { ShownPhotos } from '../../hooks/ungrouped/use-shown-photos'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import { RefreshButton } from '../group-pages/refresh-button'

interface UngroupedToolbarProps {
  posts: Posts
  selectedCount: number
  isChanging: boolean
  thumbnails: ThumbnailSizeState
  shown: ShownPhotos
  /** Null when no group can be made now. */
  onGroup: (() => void) | null
}

/** Stays at the top of the window while the grid scrolls. */
export function UngroupedToolbar(props: UngroupedToolbarProps): ReactNode {
  const { posts, selectedCount, isChanging, thumbnails, shown, onGroup } = props
  const hasSelected = selectedCount > 0
  return (
    <div className="toolbar">
      <button disabled={onGroup === null} onClick={onGroup ?? undefined}>
        {hasSelected ? `Group ${Quantity.write(selectedCount, 'photo')}` : 'Group'} <kbd>G</kbd>
      </button>
      {hasSelected && (
        <span className="quiet">{`${Quantity.writeNumber(selectedCount)} selected`}</span>
      )}
      <label className="show-published">
        <input
          type="checkbox"
          checked={shown.isPublishedShown}
          onChange={({ target }) => shown.showPublished(target.checked)}
        />
        Show published
      </label>
      <SizeSlider {...thumbnails} />
      <RefreshButton posts={posts} isDisabled={isChanging} />
    </div>
  )
}

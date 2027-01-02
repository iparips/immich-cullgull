import type { ReactNode } from 'react'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { PhotoGrid, useThumbnailSize } from '../../../../shared/photo-grid'
import type { PostsView } from '../../../wire/models/posts-view'
import { useUngroupedGrid } from '../../hooks/ungrouped/use-ungrouped-grid'
import type { Posts } from '../../hooks/use-posts'
import { GroupingMenu } from './grouping-menu'
import { LargePhoto } from './large-photo'
import { LoosePhotoCell } from './loose-photo-cell'
import { UngroupedToolbar } from './ungrouped-toolbar'

/** The cell's own edges, since nothing is said under its picture. */
const LABELS_HEIGHT = 16

interface UngroupedPageProps {
  posts: Posts
  view: PostsView
}

/** The photos of the album that are in no group. */
export function UngroupedPage({ posts, view }: UngroupedPageProps): ReactNode {
  const photos = view.loosePhotos
  const { listing, grid, menu, pane, ...large } = useUngroupedGrid(photos)
  const thumbnails = useThumbnailSize()
  const { list, selection } = grid
  const index = listing.photoIds.indexOf(list.focusedId ?? '')
  if (view.album === null) {
    return (
      <p>
        Choose the album to post from under <a href="#/groups">Groups</a>.
      </p>
    )
  }
  return (
    <div className="ungrouped">
      <UngroupedToolbar {...{ posts, thumbnails }} selectedCount={selection.selectedIds.size} />
      {photos.length === 0 && (
        <p>No photo is ungrouped. Press &quot;Refresh&quot; to read the album again.</p>
      )}
      <PhotoGrid
        listRef={list.listRef}
        listing={listing}
        selectedIds={selection.selectedIds}
        focusedId={list.focusedId}
        returnPlace={grid.returnPlace}
        thumbnailSize={thumbnails.size}
        labelsHeight={LABELS_HEIGHT}
        renderCellFn={(photo, cell) => <LoosePhotoCell photo={photo} {...cell} />}
        onClick={list.buildClickHandler((photoId, _, isShifted) =>
          isShifted ? selection.selectTo(photoId) : selection.toggle(photoId),
        )}
        onDoubleClick={list.buildClickHandler(large.openLarge)}
        onContextMenu={menu.handleContextMenu}
      />
      {menu.target && (
        <GroupingMenu target={menu.target} onLookCloser={large.openLarge} onClose={menu.close} />
      )}
      {large.isLarge && (
        <LargePhoto
          photo={photos[index]}
          position={index + 1}
          count={photos.length}
          onMove={large.moveLarge}
          onClose={large.closeLarge}
        />
      )}
      <ShortcutsPane {...pane} />
    </div>
  )
}

---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Page

## Calls To The Server

```typescript
// src/posting/page-api/posts-api.ts
export class PostsApi {
  makeGroup(name: GroupName, assetIds: readonly string[]): Promise<GroupingAnswer> // new
  addPhotos(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> // new
  undoGrouping(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> // new
  takeOut(postId: number, assetIds: readonly string[]): Promise<GroupingAnswer> // new
  /** Holds the picture's version, so that the browser asks again after an edit. */
  static getAlbumPhotoUrl(photo: Photo, size: 'thumbnail' | 'preview'): string // new
}
```

The address is /api/album-photos/{id}/{size}?v={pictureVersion}, without the query for an unedited photo.

## Hooks

```typescript
// src/posting/page/hooks/use-address.ts
export type PageAddress =
  | { page: 'groups' }
  | { page: 'ungrouped' } // new
  | { page: 'group'; postId: number }

// src/posting/page/hooks/use-posts.ts
export interface Posts {
  /** Shows the answer's view. */
  showView: (view: PostsView) => void // no longer left out
}

// src/posting/page/hooks/grouping/grouping-notice-text.ts
export class GroupingNoticeText {
  /** hasOldText says that the tag brought its earlier text back. */
  static describeMade(groupName: string, count: number, hasOldText: boolean): string
  static describeAdded(groupName: string, count: number): string
  static describeTakenOut(groupName: string, count: number): string
  static describeUndone(groupName: string, count: number): string
}

// src/posting/page/hooks/grouping/use-grouping.ts
export interface GroupingReport {
  /** Null when nothing changed. */
  text: string | null
  problem: string | null
}
export interface Grouping {
  isChanging: boolean
  report: GroupingReport | null
  /** Null when there is nothing to undo, or a change runs. */
  undoFn: (() => void) | null
  /** Throws the server's refusal, for the dialog to show. */
  makeGroup: (name: GroupName, assetIds: readonly string[]) => Promise<void>
  /** Throws as makeGroup does. */
  addPhotos: (group: GroupView, assetIds: readonly string[]) => Promise<void>
  /** Shows a refusal in the notice. */
  takeOut: (group: GroupView, assetIds: readonly string[]) => void
  /** For a refusal where no dialog is open, as from the menu. */
  showRefusal: (error: Error) => void
  closeNotice: () => void
}
export function useGrouping(api: PostsApi, posts: Posts): Grouping

// src/posting/page/hooks/grouping/use-group-name.ts
export interface GroupNameState extends GroupName {
  /** Null until the slug fits. */
  tagName: string | null
  typeTitle: (title: string) => void
  typeSlug: (slug: string) => void
}
export function useGroupName(pattern: TagPattern, newestTakenAt: string): GroupNameState

// src/posting/page/hooks/ungrouped/use-ungrouped-grid.ts
export interface UngroupedGrid {
  listing: GridListing
  grid: ReturnType<typeof usePhotoGrid>
  menu: ReturnType<typeof usePhotoMenu>
  pane: ShortcutsPaneState
  /** The photos the dialog names a group for. Null while it is closed. */
  namedPhotos: readonly Photo[] | null
  /** Opens the dialog, and null closes it. */
  nameGroup: (photoIds: readonly string[] | null) => void
  isLarge: boolean
  /** Moves the focus there first. */
  openLarge: (photoId: string) => void
  closeLarge: () => void
  /** To the photo before or after, in the grid. Stays at either end. */
  moveLarge: (step: -1 | 1) => void
  /** Opens the dialog for the selected photos. Null when none is, or a change or a refresh runs. */
  groupFn: (() => void) | null
}
/** The focus, selection, menu, dialog, large view and keys of Ungrouped. */
export function useUngroupedGrid(
  photos: readonly Photo[],
  ports: { isBusy: boolean; undoFn: (() => void) | null },
): UngroupedGrid

// src/posting/page/hooks/use-group-photos.ts
/** The order and the selection of a group's photos, of which one is changed at a time. */
export function useGroupPhotos(
  posts: Posts,
  group: GroupView,
): { reordering: Reordering; selection: PhotoSelection }
```

When the album could not be read after a making, the view has no such group yet. So useGrouping (Posting, new) names it by the title that was sent, or else the slug, and says nothing of earlier text. It otherwise finds the group in the view by postId, and reads its caption and alt text there.

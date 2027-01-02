---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Views

| File in src/posting/page/views        | Component        | Props                                                                |
|---------------------------------------|------------------|----------------------------------------------------------------------|
| page-bar.tsx                          | PageBar          | address, looseCount (new)                                            |
| grouping-notice.tsx                   | GroupingNotice   | grouping                                                             |
| ungrouped-pages/ungrouped-page.tsx    | UngroupedPage    | posts, view, grouping, pattern                                       |
| ungrouped-pages/ungrouped-toolbar.tsx | UngroupedToolbar | posts, selectedCount, isChanging, thumbnails, onGroup                |
| ungrouped-pages/loose-photos.tsx      | LoosePhotos      | photos, ungrouped, thumbnailSize                                     |
| ungrouped-pages/loose-photo-cell.tsx  | LoosePhotoCell   | photo and PhotoCellState, in memo                                    |
| ungrouped-pages/grouping-menu.tsx     | GroupingMenu     | target, groups, isChanging, onNewGroup, onAdd, onLookCloser, onClose |
| ungrouped-pages/group-dialog.tsx      | GroupDialog      | photos, groups, pattern, grouping, onClose                           |
| ungrouped-pages/large-photo.tsx       | LargePhoto       | photo, position, count, onMove, onClose                              |
| group-pages/group-editor.tsx          | GroupEditor      | api, posts, group, limits, grouping                                  |
| group-pages/group-page.tsx            | GroupPage        | gains grouping                                                       |
| group-pages/group-photos.tsx          | GroupPhotos      | gains reordering and selection                                       |
| group-pages/photo-card.tsx            | PhotoCard        | gains isSelected, and onSelect, null while reordering                |

- GroupEditor (Posting, new) takes over what GroupPage (Posting) shows of a group that is there. Its hooks could not run after the early return for one that is gone.
- GroupPhotos (Posting) no longer calls useReordering (Posting), which useGroupPhotos (Posting, new) does.
- PhotoCard (Posting) gains a clear button over the picture, class pick, with aria-pressed. The img stays as it is. The button sits under the handle.
- src/posting/page/group-contents.ts gains GroupContents.getTitle(group), the title or else the name, and GroupContents.describe and GroupContents.describeWithTags start with the name when there is a title.
- src/posting/page/main.tsx imports src/shared/grid.css between base.css and styles.css.
- The folder is ungrouped-pages, since the lint rule on imports goes by folder name. No package may take that name.

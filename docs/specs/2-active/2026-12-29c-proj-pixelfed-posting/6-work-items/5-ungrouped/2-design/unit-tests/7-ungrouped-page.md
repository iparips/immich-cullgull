---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Ungrouped Page

Each is tested through App (Posting), at #/ungrouped.

## UngroupedPage, UngroupedToolbar, LoosePhotoCell and useUngroupedGrid

Test file: src/posting/page/views/ungrouped-pages/tests/ungrouped-page.test.tsx

```text
no album chosen: links to Groups, with no toolbar
cell: shows the thumbnail from the address of its photo
no loose photo: says so, and "Refresh" reads again
click, then Shift and a click: selects the range, and the button counts it
Escape: clears the selection
G with none selected: opens nothing
typing g in the title: types it
answer without the grouped photos: they leave, and the others stay
Z: undoes
```

## GroupingMenu

Test file: src/posting/page/views/ungrouped-pages/tests/grouping-menu.test.tsx

```text
lists the groups, latest made first, by title
"Add to" a group: adds every selected photo
right-click outside the selection: acts on that photo alone
"Add to" refused: the notice shows why
"Look closer": opens the clicked photo
change running: "New group" and "Add to" are disabled
```

## GroupDialog

Test file: src/posting/page/views/ungrouped-pages/tests/group-dialog.test.tsx

```text
title typed: shows the whole tag, and "Group" sends title, slug and photos
title without a letter: asks for a slug, and "Group" is disabled
slug that does not fit: gives the example
tag of a listed group: offers to add, and does
refused: shows the message, and stays open with what was typed
answered with a problem: closes, and the photos still there are selected
```

## LargePhoto

Test file: src/posting/page/views/ungrouped-pages/tests/large-photo.test.tsx

```text
Enter, and a double-click: open the photo, with its place among all
right arrow: shows the next, and the grid's focus is on it after Escape
last photo: › is disabled
G while open: does nothing
picture does not load: says so
```

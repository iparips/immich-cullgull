---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Undo And The Address

## Table of Contents

1. [ReplacedPhotos](#replacedphotos)
2. [UndoHistory](#undohistory)
3. [UndoBlocker.isBlocked](#undoblockerisblocked)
4. [SessionUndoer.undo](#sessionundoerundo)
5. [MarkChangesFactory.build And CullSessionFactory.open](#markchangesfactorybuild-and-cullsessionfactoryopen)
6. [UndoShortcut.build](#undoshortcutbuild)
7. [AlbumAddress.replacePhotos](#albumaddressreplacephotos)
8. [useReplacedAddress And useScreen](#usereplacedaddress-and-usescreen)

## ReplacedPhotos

Test file: src/page/session/crops/tests/replaced-photos.test.ts (new)

### replace and find

```text
finds a photo that nothing replaced as itself
finds the last of two replacements from the first
undoing a replacement
  finds the original from both
replacing it again
  finds the newest from every one
```

## UndoHistory

Test file: src/page/session/undo/tests/undo-history.test.ts

### describe

```text
calls a crop "crop"
```

### dropFrom

```text
leaves out a crop, and keeps a removal made since
```

## UndoBlocker.isBlocked

Test file: src/page/session/undo/tests/undo-blocker.test.ts

```text
blocks a crop while photos move, while marks are saved, and while any album is changing
```

## SessionUndoer.undo

Test file: src/page/session/undo/tests/session-undoer.test.ts

```text
undoes a crop once, however often it is pressed
```

## MarkChangesFactory.build And CullSessionFactory.open

They are only wired differently. src/page/session/tests/cull-session-factory.test.ts stays as it is.

## UndoShortcut.build

Only its label changes, which no test names.

## AlbumAddress.replacePhotos

Test file: src/page/address/tests/album-address.test.ts

```text
changes the ID of an open photo, and those compared, and keeps the filters
returns the same address when no ID changes
leaves a group's address alone
```

## useReplacedAddress And useScreen

Test file: src/page/views/tests/cropping-a-photo.test.tsx (new), with renderAlbum and moveInHistory.

```text
saving a tilted crop
  shows the new photo at its own address, with no step added
  goes back to the grid, with the focus on the new photo
going back to a step that names the original
  shows the new photo
undoing it
  shows the original at its address
undoing it in the grid
  puts the focus on the original, which stays selected if it was
in an album one may only view
  shows the next photo
saving an untilted crop
  closes the tool, and shows the picture under its new version
```

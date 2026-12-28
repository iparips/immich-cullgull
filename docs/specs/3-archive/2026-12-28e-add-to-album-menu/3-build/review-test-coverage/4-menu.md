---
created: 2026-12-28
updated: 2026-12-28
---

# The Menu

## AlbumMenuTarget.build

```text
[y] the photo is selected -> every selected photo
[y] it is not -> that photo alone
```

- album-menu-target.test.ts: one case for each

Gaps: none.

## AlbumMenuList

```text
build(addable, openAlbumId)
  [y] leaves out the open album
  the top album
    [y] the last one added to, when listed
    [y] else the one Immich updated last
    [y] no albums -> null
  [y] the others run Z to A, with numbers compared as numbers
filterByName(nameText)
  [y] the top album matches, or does not
  [y] blank text -> all
isEmpty()
  [y] neither, only a top, or only others
```

- album-menu-list.test.ts: one case or more for each line

Gaps: none.

## useAlbumMenu And findPhotoId

```text
handleContextMenu(event)
  [y] on a photo's cell -> opens at the pointer, in place of the browser's menu
  [y] on no photo -> the browser's menu
```

- photo-menu.test.tsx: a photo's image, name and button, and the space between photos
- photo-menu.test.tsx: the selection and the focus stay as they were
- album-view.test.tsx: photos opened alone or side by side keep the browser's menu

Gaps: a month heading has no case of its own.

## AlbumMenu, AlbumMenuChoices And useAlbumMenuList

```text
the list
  [y] being read
  [y] cannot be read -> the reason
  [y] read -> the top album, then the others
  [y] nothing matches -> says so
[y] an album clicked -> adds to it, and closes
[y] closed by the browser, or a press outside -> closes, and adds nothing
[y] a press inside -> stays open
```

- album-menu.test.tsx: one case for each
- album-view.test.tsx: the open album is not listed

Gaps: none.

## NewAlbumForm

```text
[y] starts with the text searched for, and has the focus
[y] a name -> passed on, trimmed
[y] a blank name -> nothing, with "Create" disabled
```

- album-menu.test.tsx: one case for each

Gaps: none.

## useModal

```text
[y] opens the dialog
[y] stops keys on the way down, until it is gone
```

- album-menu.test.tsx: keys pressed on the body and on an album's button

Gaps: only Chrome shows Escape closing the dialog.

---
created: 2026-12-28
updated: 2026-12-28
---

# Menu Tests

## AlbumMenu

In a new file, src/page/views/grid/album-menu/tests/album-menu.test.tsx. It renders AlbumMenu with aPageApi and aCullSession, showModal works in happy-dom. Escape is stood in for by the dialog's close event.

### AlbumMenu

```text
useModal opens the dialog and stops keydown on the window in the capture phase
an album chosen: CullSession.addToAlbum, then onClose
a name given: CullSession.addToNewAlbum, then onClose
```

```text
opened for two photos
  says "Add 2 photos"
  carries the pointer's position in its style
albums still being read
  says so, and offers "New album"
albums that cannot be read
  gives the reason, and offers "New album"
albums read
  lists the top one, then the others
  narrows them as text is typed, and keeps "New album"
  says that there are none when nothing matches
an album clicked
  adds the photos to it, and closes
"New album" clicked with text in the search bar
  asks for a name, starting with that text
a name submitted
  makes the album under the trimmed name, and closes
a blank name submitted
  makes no album, and stays open
the dialog's close event, or a press outside its content
  closes, and adds nothing
a press inside its content
  stays open
a key pressed while it is open, on the body or on a button
  does not reach a listener of useShortcuts, and does once it is closed
```

The same cases cover the four below, which have none of their own.

### AlbumMenuChoices

```text
the search bar, then the reason, "Reading albums", "No albums to show" or the list, then "New album"
```

### NewAlbumForm

```text
on submit: trim the name, and call onCreate unless it is blank
```

### useAlbumMenuList

```text
PageApi.listAddableAlbums once, then AlbumMenuList.build, then AlbumMenuList.filterByName with the text
```

### useModal

```text
in a layout effect: showModal, and stop keydown on the window in the capture phase until unmounted
```

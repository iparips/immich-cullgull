---
created: 2026-12-28
updated: 2026-12-28
---

# The Card And The Menu

## CardLines.build

```text
[y] a short name -> beside "Also in:", or "Also in:" alone
[y] all fit -> every line
[y] one line, or two with no short name -> "In 8 other albums"
[y] else -> as many as fit, then the count
```

- card-lines.test.ts: one case for each line, and one for each reason to count

Gaps: none.

## TextMeasurer.measure And useCardRoom

```text
[y] no canvas -> Infinity, else the width in the font given
[n] no box -> nothing
[y] whole lines only, and at least one
[y] a report with the same room -> not drawn again
[y] a report with less room -> drawn to fit
```

- text-measurer.test.ts and card-albums.test.tsx

Gaps: a missing box cannot happen, since CardAlbums always draws it.

## CardAlbums And OtherAlbums

```text
[y] null, none, one or several albums
[y] a name must be one pixel narrower than the list
[n] the line height, and the number of lines one name may take
```

- card-albums.test.tsx and other-albums.test.tsx

Gaps: the last line is style, which only a browser shows.

## AlbumSorter.sortByName And AlbumMenuList.build

```text
[y] Z to A, with numbers compared as numbers
[y] the full albums are left out, the last one included
```

- album-sorter.test.ts and album-menu-list.test.ts

Gaps: none.

## AlbumTicks.build

```text
[y] the open album first, unless it is the timeline
[y] the others Z to A, and those unticked here
[y] label with a count when it holds some
[y] ticked: adding, or holds some with no change under way
[y] waiting: blocked, or unticked with nothing to put back
[y] taken out: less those back in the album
[y] full: held and taken out are all of the photos
```

- album-ticks.test.ts: one case or more for each line

Gaps: none.

## useAlbumTicks, useAlbumMenuList And useModal

```text
[i] untick -> the row stays before and after the answer
[i] tick -> puts back what every removal took out
[i] access: reading, locked, free, or free after a failure
[i] the focus starts in the search bar
```

- ticked-albums.test.tsx and album-menu.test.tsx

Gaps: none.

## TickedAlbums, AlbumMenuChoices And AlbumMenu

```text
[y] waiting -> aria-disabled, and a press is ignored
[y] locked -> disabled, with a title
[y] being read, could not be read, or in no album
[y] the message shows once this menu changed something
```

- ticked-albums.test.tsx: one case for each
- taking-photos-out.test.tsx: a whole AlbumView, with Z after the menu closes

Gaps: none.

## UndoButton

```text
[y] names a removal
[y] disabled when UndoBlocker says so
```

- undo-button.test.tsx

Gaps: none.

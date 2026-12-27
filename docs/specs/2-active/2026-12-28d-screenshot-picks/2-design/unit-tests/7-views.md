---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Views

All under src/page/views.

## WeeklyPicksButton

Test file: grid/tests/weekly-picks-button.test.tsx, new

```text
nothing is selected
  shows nothing
photos are selected
  says how many go, and that they go to Mistral
  passes on their IDs when pressed
there is no Mistral key
  is disabled, and names the setting
photos are moving
  is disabled, and says so
```

## AlbumGrid And GridToolbar

Test file: grid/tests/grid-weekly-picks.test.tsx, new. It covers useAlbumGrid passing startSelectedIds on as well.

```text
starts with the photos given selected
sends the selected photos from the button in the toolbar
```

## WeeklyPicksView

Test file: weekly-picks/tests/weekly-picks-view.test.tsx, new

```text
while reading
  says how many screenshots are being read, and shows them without captions
  closes from Cancel
  closes on Escape
the reading failed
  shows why
  reads again from Try again
  closes from Back to the grid
the reading is done
  shows the same markdown that would be copied
  captions each screenshot with its pick, no pick, or an unusable answer
  shows what PicksReport says
no screenshot gave a pick
  shows no list and no button to copy
```

PicksList and SentScreenshots are covered here, since only this view renders them.

## CopyAndArchiveButton

Test file: weekly-picks/tests/copy-and-archive-button.test.tsx, new

```text
photoIds = the picks' screenshots still in the album
copy fails       -> say so, archive nothing
archive is false -> stay
else onArchived
```

```text
counts the screenshots of the picks, not the picks
copies the markdown, archives those screenshots, then closes
the copy fails
  says that nothing was archived, archives nothing and stays open
  takes that message away when the next copy works
the archive fails
  stays open
some were archived before
  counts and archives only those still in the album
a mark is being saved
  is disabled, and says so
```

## AlbumView

Test file: tests/album-view.test.tsx

```text
goes from the grid to the weekly picks, and back with the same photos selected
returns to the grid after copying and archiving, with the count and the undo button
keeps the screenshots without a pick selected after the others are archived
stays on the list, with the message, when archiving fails
starts with nothing selected after viewing one photo, though weekly picks were open before
```

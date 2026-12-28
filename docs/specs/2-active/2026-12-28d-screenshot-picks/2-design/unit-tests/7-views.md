---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Views

All under src/page/views.

## SummariseButton

Test file: grid/console/tests/summarise-button.test.tsx, new

```text
nothing is selected
  is disabled, names no count, and gives no reason
photos are selected
  says how many it summarises
  passes on their IDs when pressed
there is no Mistral key
  is disabled, and names the setting
photos are moving
  is disabled, and says so
Shift+S
  passes on their IDs, as the button does
  sends nothing in each of the three cases above
```

## AlbumGrid, GridConsole And CommitSection

Test file: grid/tests/grid-weekly-picks.test.tsx, new. It covers GridOpener.summarise, and useAlbumGrid passing startSelectedIds on, as well.

```text
starts with the photos given selected
sends the selected photos from the button in the Commit section, and keeps the grid's place
```

## WeeklyPicksView

Test file: weekly-picks/tests/weekly-picks-view.test.tsx, new

```text
while reading
  says how many screenshots are being read, and shows them without captions
  closes from Cancel
  closes on Escape
  undoes on z
the reading failed
  shows why
  reads again from Try again
  closes from Back to the grid
the reading is done
  shows the same markdown that would be copied
  captions each screenshot with its pick, its quote and who said it, nothing found, or an unusable answer
  says which are kept, and why
  names the other albums of each
  shows what PicksReport says
no screenshot gave a pick or a quote
  shows no list and no Commit section
a screenshot is pressed
  shows it alone, and marks its line
  marks no line when it gave none
  leaves the text of the list as it was
  brings the others back from All screenshots, and focuses the one that was large
  brings them back when it is pressed again
  brings them back on Escape, and closes on the next
```

WeeklyPicksToolbar, PicksList and SentScreenshots are covered here, since only this view renders them.

## CopyAndDeleteSection

Test file: weekly-picks/tests/copy-and-delete-section.test.tsx, new

```text
photoIds = the lines' screenshots still in the album, without the kept
copy fails             -> say so, delete nothing
trashUnpicked is false -> stay
else                   -> onDeleted
```

```text
counts the screenshots of the list, quotes included, not its lines
leaves out one that is picked, and one marked to archive
copies the markdown, deletes those screenshots, then closes
the copy fails
  says that nothing was deleted, deletes nothing and stays open
  takes that message away when the next copy works
the delete fails
  stays open
some were deleted before
  counts and deletes only those still in the album
Immich's trash is off
  is disabled, and says so
```

## AlbumView

Test file: tests/album-weekly-picks.test.tsx, new, since album-view.test.tsx is near its 240 lines.

```text
goes from the grid to the weekly picks, and back with the same photos selected
returns to the grid after copying and deleting, with the count and the undo button, at the place it was left
keeps the screenshots with nothing found selected after the others are deleted
stays on the list, with the message, when deleting fails
starts with nothing selected after viewing one photo, though weekly picks were open before
```

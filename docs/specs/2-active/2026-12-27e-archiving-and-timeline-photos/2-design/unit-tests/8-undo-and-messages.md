---
created: 2026-12-27
updated: 2026-12-27
---

# Undo And Message Tests

New test files sit in src/page/session/moves/tests/.

## SessionUndoer

### undo

Tests stay in src/page/session/tests/cull-session-factory.test.ts.

```text
nothing to undo, photos moving, or marks unsaved: do nothing
send lastMove, clear it, report, read the album again
failed: keep lastMove, say why, read the album again
```

```text
the culled were archived from the grid
  sends them as archived and as culled
a group finished with an archive and a delete
  sends both lists, and says how many of each came back
undoing fails
  keeps the undo, and says why
```

## LastMove

### build

Tests land in last-move.test.ts (new).

```text
null when nothing was trashed or archived
culledIds and toArchiveIds: those of the archived photos with that mark
```

```text
nothing moved
  returns null
a picked, a culled and a marked photo archived, and a culled one trashed
  lists the archived cull and the archived mark, and not the trashed cull
```

## MoveReport

### describe

Tests land in move-report.test.ts, today's trash-report.test.ts.

```text
"N archived." then "N moved to Immich's trash.", leaving out a zero
both zero: "Nothing was moved."
the kept photos by name, then the failure, if any
```

```text
photos archived and trashed
  names both counts
nothing moved, and twelve kept
  says nothing was moved, names ten and counts two more
everything moved, and a failure
  still gives the failure
```

### describeUndo

```text
"N restored from Immich's trash." then "N taken out of the archive.", leaving out a zero
```

```text
only trashed: the first alone
both: the first, then the second
```

## MoveBlocker

### findReason

Tests land in move-blocker.test.ts (new). The order is in [3-finishing-a-group.md](../3-finishing-a-group.md).

```text
the first that applies, in the order the design lists
```

```text
only photos to archive
  is null with the trash off, and with other albums still unread
  gives "Saving marks" when a mark is unsaved
photos to trash
  gives "Immich's trash is off", and "Checking other albums"
its own reason, and nothing to move
  gives its own reason
nothing to move
  gives "Nothing to delete or archive"
```

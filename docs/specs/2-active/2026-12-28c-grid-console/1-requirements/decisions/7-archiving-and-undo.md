---
created: 2026-12-28
updated: 2026-12-28
---

# Archiving And Undo

Both were decided after the build review, which does not cover them.

## D9: Is a photo marked to archive first, or archived at once? [resolved 2026-12-28]

### Decision

Option 2. The user: archiving can happen straight away without planning, but with an undo.

### Problem

In the album grid, the console has "Archive the 3 selected" and "Archive the 2 marked". The first archives at once. The second takes photos marked with one photo open or side by side, but the grid has no way to mark one. The user tried the grid and found the second button misleading.

Scenario: the user has one photo open, wants it out of the album, and presses Shift+A.

### Option 1: Mark First, As Culling Does

The photo reads "To archive" and stays. The grid gains a way to mark, and one button archives all the marked.

Pros
- Archiving and deleting work alike.

Cons
- Archiving from the grid takes two presses, where it took one.

### Option 2: Archive At Once

The photo leaves the album, and the next one shows. The undo button brings it back.

Pros
- One press, and one archive button in each view.

Cons
- Photos already marked keep a mark that the page no longer sets.

### Recommendation

Option 2: archiving is easy to take back, so planning it adds little.

### Photos Already Marked

They still read "To archive", and "Delete the unpicked" still leaves them alone. Without that, a photo the user meant to archive could be deleted.

## D10: How far back does undo go? [resolved 2026-12-28]

### Decision

Option 2. The user: the first undo takes back the archive, and the second the delete.

### Problem

The page remembers one move. The user deletes five photos, then archives two. "Undo archive (2)" brings the two back, and nothing here brings back the five.

### Option 1: The Last Move Alone

The five must be restored in Immich's trash.

Pros
- Nothing changes.

Cons
- Archiving at once makes moves frequent, so each one would soon lose its undo.

### Option 2: Every Move, The Latest First

After "Undo archive (2)", the button reads "Undo delete (5)". The list is lost on a reload, or when another album opens.

Pros
- Every move since the album was opened can be taken back.

Cons
- A move that cannot be undone blocks the ones before it.

### Recommendation

Option 2: it is what the user asked for.

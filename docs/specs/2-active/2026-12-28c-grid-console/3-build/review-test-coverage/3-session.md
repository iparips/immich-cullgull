---
created: 2026-12-28
updated: 2026-12-28
---

# Saving Changes And Moving Photos

## MarkSaver

### toggleFavourite

```text
toggleFavourite(photoId)
  [y] becomes a favourite -> picked too, and the pick is saved first
  stops being a favourite
    [y] picked -> keeps its pick, which is saved first
    [y] any other mark -> only the favourite is saved
```

- mark-saver.test.ts: picks a culled photo it makes a favourite, at once, and saves the pick first
- mark-saver.test.ts: keeps the pick of a photo that stops being a favourite, and saves the pick first
- mark-saver.test.ts: saves the favourite alone for a photo marked to archive

Gaps: none.

### change And finishPhoto

```text
change(photoId, changed, saveFn)
  [y] photos are moving -> nothing
  shows the change, and saves it in turn
  [y] a later change to the photo is unsaved -> waits for that one
  the last change to the photo is answered
    [y] none failed -> stays as shown
    [y] the last failed -> back to what Immich holds, and says why
    an earlier one failed, and the last was saved
      [y] Immich holds what shows -> says nothing
      [y] Immich holds something else -> back to that, and says why
```

- mark-saver.test.ts: changes nothing while photos move
- mark-saver.test.ts: sends changes in the order made when the pick is taken off before it is saved
- mark-saver.test.ts: goes back to what Immich holds when every change fails
- mark-saver.test.ts: goes back to the old favourite, but keeps a pick that was saved, on a failure
- mark-saver.test.ts: keeps the last change, and says nothing, when only an earlier one fails
- mark-saver.test.ts: goes back to the old favourite, and says why, though a later change to the mark is saved. The review added this one

Gaps: none.

## GroupMover.moveOn

```text
moveOn()
  [y] photos are moving, or no group is selected -> nothing
  [y] a group -> marks it looked at, and selects the next
  [y] the server refuses -> adds a message that it will be offered again
```

- session-photo-mover.test.ts: selects the next group, and marks the whole group looked at
- session-photo-mover.test.ts: keeps the report, and adds that the group will be offered again, when that fails
- session-photo-mover.test.ts: ignores every other change until the photos have moved

Gaps: none.

## SessionPhotoMover

### trashGroupUnpicked

```text
trashGroupUnpicked()
  [y] no group, or none picked in it -> sends nothing
  [y] all moved -> GroupMover.moveOn, then drops the photos in the same render
  [y] some were kept -> stays on the group, and names them
```

- session-photo-mover.test.ts: sends nothing when no group is selected, and for a group with no pick
- session-photo-mover.test.ts: sends the group's unpicked photos and its keepers, then moves on, when all moved
- session-photo-mover.test.ts: has dropped the photos before the looked-at request is answered
- session-photo-mover.test.ts: stays on the group, reloads the album and names what was kept when some are

Gaps: none.

### trashUnpicked, trashCulled, archiveMarked And archivePhotos

```text
trashUnpicked(photoIds)
  [y] none picked, or the server refuses -> false
  [y] some were kept -> false
  [y] all moved -> true
trashCulled(photoIds)
  [y] sends the culled among them, and drops a group it empties
archiveMarked(photoIds)
  [y] sends the marked among them
archivePhotos(photoIds)
  [y] archives them whatever their marks
  [n] the server refuses -> shows no outcome
```

- session-photo-mover.test.ts: four cases on what trashUnpicked answers
- session-photo-mover.test.ts: drops a group that it empties, and selects the next
- session-photo-mover.test.ts: sends the marked, and the culled, among those given alone

Gaps
- SessionPhotoMover.archivePhotos is never refused in a test.

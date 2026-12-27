---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Session

## SessionPhotoMover

Test file: src/page/session/moves/tests/session-photo-mover.test.ts

### trashGroupUnpicked

```text
no group, or GroupRest.canBeTrashed is false: send nothing
send the request
all moved: GroupMover.moveOn, not waited for, then show the outcome, then wait
some kept: show the outcome alone
```

```text
the group has a pick, a cull, an unmarked photo and one marked to archive
  sends the cull and the unmarked, with the pick as keeper and none to archive
  selects the next group, and marks the whole group looked at
  has dropped the photos from the album before the looked-at request is answered
the looked-at request fails
  keeps the report, and adds that the group will be offered again
some photos are kept
  stays on the group, reloads the album and names them
the group has no pick
  sends nothing
no group is selected
  sends nothing
```

Of the present cases on finishGroup:

- Those on refusal, on reloading and on other changes meanwhile stay, under the new name.
- Those on the three lists, on a cull with no pick, on trashing that failed after archiving, and on no marks go. One request no longer does both, and nothing is sent without a pick.
- The one where every photo leaves the album becomes the case on trashCulled below.

### trashUnpicked

```text
true only when an outcome came back with nothing kept
```

```text
every photo moved
  answers true
a photo was kept
  answers false
the server refuses
  answers false
nothing is picked
  sends nothing and answers false
```

### trashCulled and archiveMarked

```text
the photos given that have the mark, with no keepers
```

```text
trashCulled
  sends the culled among those given, and none culled elsewhere
archiveMarked
  sends the marked among those given, and none marked elsewhere
a group whose photos are all culled, then trashCulled
  drops the group and selects the next
```

### finishPhotos

It goes, and so does its case "sends a photo marked to archive from finishPhotos". The cases on trashUnpicked and archiveMarked take its place.

## GroupMover

### moveOn

Test file: src/page/session/tests/cull-session-factory.test.ts, beside its present cases

```text
failure: add to the message
```

Covered by the case above on the looked-at request.

## CullSessionFactory

Test file: src/page/session/tests/cull-session-factory.test.ts

```text
passes each method's arguments on to SessionPhotoMover
```

Covered by the cases above, which all go through CullSessionFactory.open. Its present cases pass the photo IDs to trashCulled.

The case on undoing "sends both lists" goes by finishPhotos, and one press no longer moves both ways. It becomes: after archiveMarked, undo sends the archived photo as archived and as marked to archive, and says that it was taken out of the archive.

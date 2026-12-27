---
created: 2026-12-27
updated: 2026-12-27
---

# Mark And Group Tests

## MarkRepository

Tests land in src/server/tests/mark-repository.test.ts.

### readMarks

```text
picked: tagged, or a favourite not unpicked
to archive: tagged to-be-archived and not picked
culled: tagged to-be-deleted and neither of those
```

```text
a photo tagged to-be-archived and to-be-deleted
  is returned as to archive only
a photo tagged to-be-archived and picked
  is returned as picked only
```

### setMark

```text
add the new mark's tag first, then remove the others
unpick for culled, to-archive and none
```

```text
picked: add pick, remove cull, remove to-archive
culled: add cull, remove pick, remove to-archive
to-archive: add to-archive, remove pick, remove cull
none: remove pick, remove cull, remove to-archive
a favourite marked to archive
  is remembered as unpicked
```

### removeArchivedMarks

```text
remove the cull tag, then the to-archive tag
```

```text
two photos
  removes both tags from both, and leaves the pick alone
```

### restoreMark

```text
add the tag of the mark
```

```text
culled: adds the cull tag alone
to-archive: adds the to-archive tag alone
```

## GroupRest

Tests land in src/culling/tests/group-rest.test.ts.

### build

```text
photoIds: neither picked nor marked to archive
culledIds: those of photoIds that are culled
toArchiveIds: those marked to archive
```

```text
a pick, a cull, a photo marked to archive and one unmarked
  puts each in its own list, the cull and the unmarked both in photoIds
an ungrouped photo
  is in none of them
```

### hasMarks

```text
true when any of keeperIds, culledIds and toArchiveIds has a photo
```

```text
no marks: false
one pick, one cull, or one to archive: true
```

### buildMarksRequest

```text
trashIds: photoIds with a keeper, or else culledIds
archiveIds: toArchiveIds
```

```text
a pick
  trashes the unmarked and the culled, and names the pick as a keeper
no pick
  trashes the culled alone, with no keeper
photos marked to archive
  archives them, with a pick or without
```

---
created: 2026-12-27
updated: 2026-12-27
---

# Culling And Page Client Coverage

[y] covered directly, [n] not covered, [i] incidental. All tests here are unit tests.

## PhotoGroup And TimeGrouper

### getShownIds, hide, showAll, remove, group

```text
[y] getShownIds() leaves hidden photos out
[y] hide(id), showAll()
[y] remove(ids) from the group and its hidden photos
group(photos, gapSeconds)
  [y] gap equal -> same group
  [y] gap over -> new group
  [y] a run longer than the gap -> one group
  [y] single photo -> left out
  [y] out of order -> sorted
```

- photo-group.test.ts and time-grouper.test.ts: one test per branch

## CullAlbum

### getUnculledPhotos, getUnpickedIds, setPicked, markLookedAt, remove

```text
[y] getUnculledPhotos() leaves out videos, picks, looked-at photos
[y] getUnpickedIds() keeps videos
[y] setPicked(id, true / false)
[y] markLookedAt(ids) adds
[y] remove(ids) drops photos and their picks
```

- cull-album.test.ts: six tests

## CullState

### groupByTime, groupByHand

```text
groupByTime(gapSeconds)
  [y] keep groups made by hand, replace the others
  [y] none found -> none selected
groupByHand(photoIds)
  [y] videos left out
  [y] fewer than two -> unchanged
  [y] taken from another group, dropped below two
```

- cull-state.test.ts: eight tests

### selectGroup, moveOn, replaceCurrentGroup, replaceAlbum, getCurrentGroup

```text
[y] selectGroup(index)
moveOn()
  [y] no group -> unchanged
  [y] more follow -> next selected
  [y] last -> none selected
[y] replaceCurrentGroup(group) changes that one only
replaceAlbum(album)
  [y] none selected
  [y] whole group gone -> same group stays selected
[y] getCurrentGroup() none -> null
```

- cull-state.test.ts: nine tests

## GroupRest And RestSelection

### buildFromGroup, canBeTrashed, toggle, getSelectedIds, getSelectedIdsInOtherAlbums

```text
[y] buildFromGroup: hidden unpicked counted, hidden pick a keeper, ungrouped absent
[y] canBeTrashed: no keeper, nothing to trash, both present
[y] toggle: leave out, select again
[y] getSelectedIds
[y] getSelectedIdsInOtherAlbums
```

- group-rest.test.ts and rest-selection.test.ts: ten tests

## PageApi

### Every Method

```text
[y] ok -> JSON or Blob
[y] not ok -> throw the server's message
[y] setPicked: PUT or DELETE
[y] getImageUrl: edited flag
[y] abort -> the abort error
```

- page-api.test.ts

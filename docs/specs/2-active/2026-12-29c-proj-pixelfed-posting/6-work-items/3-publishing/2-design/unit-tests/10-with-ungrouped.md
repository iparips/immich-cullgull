---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Closed Groups and "Show Published"

## Server

### PublishedUploads

Test file: src/posting/deliveries/tests/published-uploads.test.ts

```text
post published by its second attempt: holds the photos of that attempt, and not one only the first uploaded
photo in two published posts: buildLastTimes gives the newer time
post unknown, with uploads: is not published, and its photos have no time
```

### LoosePhotoReader.listPhotos and listPublished

Test file: src/posting/groups/tests/loose-photo-reader.test.ts

```text
photo with a published tag that its post held: is published, with the day
photo with a published tag that its post did not hold: is loose
published photo that is also in an unpublished group: is in neither list
published photo with no tag left: is published
photo of an unknown group: is in neither list
```

### GroupingChecker

Test file: src/posting/groups/tests/grouping-checker.test.ts

```text
checkNewGroup with the tag of a published post that has no photo in the album: throws
checkNewGroup with the tag of a failed post that has no photo in the album: gives the tag
checkNewGroup with a loose and a published photo: gives the tag
checkAdding, checkTakingOut and checkUndo on a closed group: each throws
```

### PostRepository.findPostByTag

Test file: src/posting/groups/tests/post-repository.test.ts

```text
post with nothing in the album: is found
tag never used: null
```

### GroupRegrouper.regroup

Test file: src/posting/groups/tests/group-regrouper.test.ts

```text
two photos under a published tag, one that its post held: both get the new tag, and the other loses the old one with those below it
photo with the tag of an unpublished group: keeps it
photo that Immich refused: keeps its old tag
taking the old tag off fails: throws, after the new tag was put on
changed photos: are those of the new tag alone
```

### GroupChanger

Test file: src/posting/groups/tests/group-changer.test.ts

```text
makeGroup and addPhotos of a photo with an old tag: take that tag off after the new one went on
undo of a group published since: throws, and asks Immich nothing
```

### PostsViewReader.read

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts

```text
published photo: is among the published ones, and not among the loose
no account: has none
```

## Page

### useShownPhotos

Test file: src/posting/page/hooks/ungrouped/tests/use-shown-photos.test.ts

```text
shown, with a published photo taken between two loose ones: stands between them, with its time
the view changes only the deliveries: gives the same list
```

### UngroupedPage, UngroupedToolbar, LoosePhotos, LoosePhotoCell, GroupNameHint and GroupDialog

Test file: src/posting/page/views/ungrouped-pages/tests/show-published.test.tsx

```text
"Show published" is off at first: no published photo shows
ticked: published photos show with their day and zone, and the number in the bar stays
unticked with a published photo selected: it is no longer selected
no loose photo, and one published: the tick is there
menu: does not offer a group that is publishing
slug of a published group: says so, and "Group" is disabled
slug of an unknown group: says that it can no longer be changed
```

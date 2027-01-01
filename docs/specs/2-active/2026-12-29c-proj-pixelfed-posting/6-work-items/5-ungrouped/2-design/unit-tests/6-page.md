---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Page

Views are tested through App (Posting), with renderPosts of render-posts.tsx, which a test of Ungrouped gives #/ungrouped.

## PostsApi

Test file: src/posting/page-api/tests/posts-api.test.ts

```text
makeGroup, addPhotos, undoGrouping and takeOut: each posts its body to its path, and returns the answer
getAlbumPhotoUrl: has the version of an edited photo, encoded, and none for another
```

## useAddress and PageBar

Test files: src/posting/page/hooks/tests/use-address.test.ts and src/posting/page/views/tests/page-bar.test.tsx

```text
#/ungrouped: is Ungrouped
bar: gives the count of loose photos
page of a group: marks Groups as current
Ungrouped: marks Ungrouped alone
```

## GroupContents

Test file: src/posting/page/tests/group-contents.test.ts

```text
getTitle: gives the title, or else the name
describe and describeWithTags: start with the name when there is a title, and not otherwise
```

## GroupingNoticeText

Test file: src/posting/page/hooks/grouping/tests/grouping-notice-text.test.ts

```text
describeMade: names the group and the number
describeMade, with a caption or an alt text: adds that its earlier text is back
describeAdded, describeTakenOut, describeUndone: each its line
```

## useGrouping

Test file: src/posting/page/hooks/grouping/tests/use-grouping.test.ts

```text
group made: shows the new view, and undo is there
  undo: sends the changed IDs alone, and is then gone
  second group made: undo is of the second
  photos taken out: undo is gone
  notice closed: undo is gone
answer with no changed ID: gives the problem, and no undo
makeGroup refused: throws, and leaves the notice and the undo as they were
takeOut or undo refused: gives the message as the problem
change running: isChanging is true, and undo is null
```

## useGroupName

Test file: src/posting/page/hooks/grouping/tests/use-group-name.test.ts

```text
title typed: the slug follows
slug typed, then the title: the slug stays
slug with spaces around it: the tag's name has none
slug that does not fit: tagName is null
```

## GroupPage, GroupEditor, GroupPhotos, PhotoCard and useGroupPhotos

Test files: group-page.test.tsx and group-photos.test.tsx in src/posting/page/views/group-pages/tests

```text
photo clicked, then U: takes it out
Shift and a click: selects the range
U while typing a caption: types it
reordering: no photo can be selected, and the selection is gone
last photo taken out: says its text is kept
group with a title: is headed by it, with the tag below
```

## GroupList and GroupsPage

Test file: groups-page.test.tsx in the same folder

```text
group with a title: the row shows it, then the tag
no group: the text leads to Ungrouped
```

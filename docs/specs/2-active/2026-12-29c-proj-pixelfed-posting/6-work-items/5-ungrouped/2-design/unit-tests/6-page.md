---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Page

Views are tested through App (Posting), with renderPosts of render-posts.tsx, which a test of Ungrouped gives #/ungrouped.

## Table of Contents

1. [PostsApi](#postsapi)
2. [useAddress and PageBar](#useaddress-and-pagebar)
3. [GroupContents](#groupcontents)
4. [usePosts](#useposts)
5. [GroupingNotice and App](#groupingnotice-and-app)
6. [GroupingNoticeText](#groupingnoticetext)
7. [useGrouping](#usegrouping)
8. [useGroupName](#usegroupname)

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

## usePosts

Test file: src/posting/page/hooks/tests/use-posts.test.ts

```text
showView: shows the view given, with what was typed laid over it
```

## GroupingNotice and App

Test file: src/posting/page/views/tests/grouping-notice.test.tsx

```text
"Undo" pressed: undoes, and the notice says so
"Close" pressed: the notice goes, and Z does nothing
group opened from Groups: the notice stays
Z on a group's page: undoes
problem: is an alert, after the line on what changed
```

## GroupingNoticeText

Test file: src/posting/page/hooks/grouping/tests/grouping-notice-text.test.ts

```text
describeMade: names the group and the number
describeMade, with old text: adds that its earlier text is back
describeAdded, describeTakenOut, describeUndone: each its line
```

## useGrouping

Test file: src/posting/page/hooks/grouping/tests/use-grouping.test.ts

```text
group made: shows the new view, and undoFn is there
  undo: sends the changed IDs alone, and is then gone
  second group made: undoFn is for the second
  photos taken out: undoFn is null
  notice closed: undoFn is null
group made with a tag used before: the text says its earlier text is back
group made, and not in the view: is named by its title, or by its slug without one
answer with no changed ID: gives the problem, and no undo
makeGroup refused: throws, and leaves the notice and the undo as they were
takeOut or undo refused: gives the message as the problem
change running: isChanging is true, and undoFn is null
```

## useGroupName

Test file: src/posting/page/hooks/grouping/tests/use-group-name.test.ts

```text
title typed: the slug follows
slug typed, then the title: the slug stays
slug with spaces around it: the tag's name has none
slug that does not fit: tagName is null
```

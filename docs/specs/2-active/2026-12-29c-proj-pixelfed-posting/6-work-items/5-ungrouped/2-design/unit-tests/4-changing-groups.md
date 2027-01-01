---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Changing Groups

## GroupingChecker

Test file: src/posting/groups/tests/grouping-checker.test.ts

```text
checkNewGroup
  returns the full tag when the slug fits and every photo is loose
  slug does not fit: throws
  a listed group has the tag: throws
  a post with that tag is not listed: returns the tag
  a photo is in a group, or not in the album: throws
checkAdding
  returns the post
  post not listed: throws
  a photo is not loose: throws
checkTakingOut
  returns the post
  a photo is not in it: throws
```

## GroupChanger

Test file: src/posting/groups/tests/group-changer.test.ts, with a mock GroupTagger and an importer whose reader is a mock

```text
makeGroup
  saves the trimmed title before tagging, and returns the post's ID with the change
  blank title: saves null
  refused by the checker: neither saves nor tags
  tagging fails: returns the failure, and the post is not listed
addPhotos: tags with the group's tag, and leaves its title
undoGrouping
  untags the exact tag from those photos alone
  no such post: throws PostingRefusal
takeOut: untags the tag and those below
```

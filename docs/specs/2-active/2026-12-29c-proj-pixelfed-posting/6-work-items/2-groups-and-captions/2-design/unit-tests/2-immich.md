---
created: 2026-12-29
updated: 2027-01-01
---

# Unit Tests: Tags and Immich

## TagPattern.isUnderStart, findGroupTag and getShortName

Test file: src/posting/rules/tests/tag-pattern.test.ts

```text
isUnderStart
  true for cullgull and cullgull/a, false for cullgulls and pick
findGroupTag
  a tag that fits the shape: gives itself
  one or more levels below it: gives the tag that fits
  cullgull, cullgull/2026-12, cullgull/trams/one: null
  a month of 00 or 13, or a year of two digits: null
getShortName: leaves out cullgull/
the example fits the shape
```

## AssetSearcher.findAssets

Test file: src/shared/immich/tests/asset-searcher.test.ts. The existing cases of AssetSearcher.findPhotos stay, and now cover paging through it.

```text
returns each asset as Immich gave it, exifInfo whole
```

## PostTagReader.readTags

Test file: src/posting/immich/tests/post-tag-reader.test.ts

```text
tags cullgull, cullgull/a, cullgull/a/one, cullgulls and pick
  returns the first three
```

## GroupReader.readGroups

Test file: src/posting/immich/tests/group-reader.test.ts

```text
tags = PostTagReader.readTags; search each in the album, timeline only
a tag is a group when TagPattern.findGroupTag gives the tag itself
a photo in no group is a stray of the deepest tag holding it
note each photo's other tags; order by time taken, then ID; count videos
```

```text
two tags with photos
  returns both by name, their photos in the order taken
photos taken at the same moment
  orders them by ID
photo with two titles
  names the other tag on it, in both groups
photo with a title, tagged with its month too
  is in its group, with no other tag, and is no stray
photo tagged a level below a title
  is in the title's group, with the deeper tag named on it
photos tagged cullgull/2026-12 alone, cullgull alone, or cullgull/trams
  are in no group, and are counted under that tag
photo under two stray tags, as deep
  is counted once, under the first by name
photo with a title, tagged cullgull/trams too
  is in its group, with no other tag, and is no stray
video with a title
  is counted for its group, and is not among its photos
video tagged cullgull/2026-12 alone
  is no stray
tag with no photo and no video in the album
  has no group
photo Immich has no thumbhash for
  has a version that starts with none
edited photo
  has a version that changes with its last change
photo without exifInfo
  has no camera details
```

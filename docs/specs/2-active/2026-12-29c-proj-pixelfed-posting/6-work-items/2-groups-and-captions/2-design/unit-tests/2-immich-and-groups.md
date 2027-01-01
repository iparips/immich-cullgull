---
created: 2026-12-29
updated: 2026-12-31
---

# Unit Tests: Immich and Groups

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
a tag two levels below cullgull is a group
a photo in no group is a stray of the deepest tag holding it
note each photo's other tags; order by time taken, then ID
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
photos tagged with a month alone, or cullgull alone
  are in no group, and are counted under that tag
tag with no photo in the album
  has no group
photo Immich has no thumbhash for
  has a version that starts with none
edited photo
  has a version that changes with its last change
photo without exifInfo
  has no camera details
```

## PostRepository

### listPosts and findPost

Test file: src/posting/groups/tests/post-repository.test.ts

```text
listPosts returns posts by tag name, with their photos in position
listPosts leaves out a post with no photo in the album
findPost returns null for an ID never given
```

### saveFound

Test file: src/posting/groups/tests/post-repository-save-found.test.ts

```text
find the post by tag name, else by tag ID, else insert
set every position to null, then write the photos found
```

```text
group seen before
  keeps its caption and alt text, and takes the new order
tag deleted and made again, with a new ID
  keeps its post
tag renamed
  keeps its post, under the new name
tag renamed to the name of an older post
  joins the older post, and the other keeps its text without a tag ID
photo that left and came back
  has its alt text again
group no longer found
  is not listed, and has its caption again when it returns
write fails half-way
  leaves every group as it was
```

### saveCaption and saveAltText

Test file: src/posting/groups/tests/post-repository.test.ts

```text
text is saved for that post, or that photo of it, alone
post or photo unknown: throws PostingRefusal
```

## GroupRefresher.choose and refresh

Test file: src/posting/groups/tests/group-refresher.test.ts

```text
album chosen
  saves the choice, the groups and the time, and returns the counts
Immich fails while choosing
  throws, and keeps the album chosen before
refresh with no album
  throws PostingRefusal
limits not read
  still saves the groups, and returns the error
```

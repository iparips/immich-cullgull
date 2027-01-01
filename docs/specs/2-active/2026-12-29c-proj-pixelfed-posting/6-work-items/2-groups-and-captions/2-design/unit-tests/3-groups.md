---
created: 2026-12-29
updated: 2027-01-01
---

# Unit Tests: Groups

## PostRepository

### listPosts and findPost

Test file: src/posting/groups/tests/post-repository.test.ts

```text
listPosts returns posts by tag name, with their photos in position
listPosts leaves out a post with no photo and no video in the album
listPosts returns a post that has videos alone, with their number
findPost returns null for an ID never given
```

### saveFound

Test file: src/posting/groups/tests/post-repository-save-found.test.ts

```text
set every position to null and every video count to 0
find each post by tag name, else by tag ID, else insert
write the photos found, and the number of videos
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
group no longer found, videos and all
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
  saves the choice, the strays, the groups and the time, and returns the counts
album read again
  replaces the time and the strays, and keeps the album
Immich fails while choosing
  throws, and keeps the album chosen before
refresh with no album
  throws PostingRefusal
limits not read
  still saves the groups, and returns the error
```

## AlbumChoiceRepository.find and save

Test file: src/posting/groups/tests/album-choice-repository.test.ts

```text
nothing saved: find returns null
second album saved: replaces the first, stray tags included
```

## LimitsRefresher.refresh and AccountRepository.saveLimits

Test files: src/posting/accounts/tests/limits-refresher.test.ts and account-repository.test.ts

```text
LimitsRefresher.refresh
  server gives new limits: the account has them
  server fails with PixelfedError: returns it, and the limits stay
  any other error: propagates
  no account: returns null, and asks nothing
AccountRepository.saveLimits
  changes the limits alone, and the token still opens
```

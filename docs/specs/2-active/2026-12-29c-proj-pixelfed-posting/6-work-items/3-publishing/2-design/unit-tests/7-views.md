---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Views

All test files are in src/posting/posts-view/tests.

## PostSorter

Test file: post-sorter.test.ts

### listUnpublished

```text
post never sent, or failed
  is listed with its delivery while the album holds a photo or a video of it
  is left out when the album holds nothing of it
post publishing or unknown
  is listed even when the album holds nothing of it
post published
  is left out
photo with the tag of a published post, or one below it
  has that tag no longer among its other tags
photo with the tag of an unpublished post, or one below its own
  keeps it
```

### listPublished

```text
two published posts: gives the newest first, each with the attempt that made it
post published by its first of two attempts: gives the first
```

## GroupViewBuilder.build

Test file: group-view-builder.test.ts

```text
photo published twice: has both earlier posts, the newest first
photo uploaded by an attempt that failed: has none
photo left behind by the limit of a published post: has none
post never sent: has no delivery
```

## DeliveryViewBuilder.build

Test file: delivery-view-builder.test.ts

```text
no delivery: null
failed: has its failure
unknown: has its reason, and the time to check again
publishing, one of two uploaded: has one photo sent, and is not creating
publishing, with the final request sent: is creating
```

## HistoryBuilder.build

Test file: history-builder.test.ts

```text
post published, with its text and photos changed since
  has the caption, the pictures, the alt text and the account of the attempt that made it
two photos in the album with its tag, one of them never uploaded
  counts one not posted
```

## PostsViewReader

Test file: posts-view-reader.test.ts. Its existing cases gain a DeliveryRepository with nothing in it.

### read, findSentPicture and listKeys

```text
unknown post whose photos all left the album: is among the groups
no account: has no history
published post: is in the history and not in the groups
findPhoto with the key of a published post's photo: null
findSentPicture with the key of a published upload: gives its group and position
findSentPicture with that of a failed or unknown one: null
listKeys: holds what was sent for publishing, unknown and published posts, and not for a failed one
```

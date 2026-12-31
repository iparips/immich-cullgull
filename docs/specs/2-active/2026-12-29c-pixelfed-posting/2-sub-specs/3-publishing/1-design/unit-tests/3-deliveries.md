---
created: 2026-12-29
updated: 2026-12-31
---

# Unit Tests: Deliveries and Groups

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts

```text
database at version 2 holding a post and its caption: gains the new tables and keeps both
```

## AttemptFinder.findByMedia and getLast

Test file: src/posting/deliveries/tests/attempt-finder.test.ts

```text
media of the first of two attempts: gives the first
media of neither: null
last attempt: the newest
```

## DeliveryRepository

### begin

Test file: src/posting/deliveries/tests/delivery-repository-begin.test.ts

```text
post with no state
  is publishing, with a key, and one attempt naming the account and caption
post that failed
  is publishing again, with the same key and a second attempt
  keeps the uploads of the first attempt
post in publishing, unknown or published
  throws PostingRefusal, and adds no attempt
```

### saveUpload, markCreateSent, markPublished, markFailed and markUnknown

Test file: src/posting/deliveries/tests/delivery-repository.test.ts

```text
upload saved: findDelivery returns it on its attempt
create marked as sent: the attempt has the time
create marked on an old attempt, or a post no longer publishing: throws
published: has the link, the server's time, the attempt that uploaded its media, and the failure from before
published after being unknown, with no failure: has no failure
failed: has its failure, and no doubt
unknown: has its doubt, and keeps the failure from before
mark a published post failed or unknown: leaves it published
mark an attempt that is no longer the last: changes nothing
```

### findDelivery, listDeliveries and listLockedPostIds

Test file: src/posting/deliveries/tests/delivery-repository.test.ts

```text
post never sent: findDelivery returns null
listDeliveries: returns each with its attempts, oldest first
listLockedPostIds: holds publishing, unknown and published posts, and no failed one
```

### interruptAll

Test file: src/posting/deliveries/tests/delivery-repository.test.ts

```text
one post in each state
  makes the publishing one unknown, saying Cullgull stopped
  returns it and the one unknown before, and changes no other
```

## PostRepository.saveFound

Test file: src/posting/groups/tests/post-repository-save-found.test.ts. The existing cases pass an empty set.

```text
locked post whose photos changed in Immich
  keeps its photos, order and text, and counts the photos added
locked post whose tag was renamed
  takes the new name, so that the tag starts no second post
```

## GroupRefresher.refresh

Test file: src/posting/groups/tests/group-refresher.test.ts. The existing cases pass a repository with no deliveries.

```text
post is unknown: a refresh leaves its photos alone
```

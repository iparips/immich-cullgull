---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests: Deliveries

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts. The cases that list the tables and the version gain the three tables and the new number.

```text
database one version behind, holding a post and its caption
  gains the three tables, and keeps both
```

## AttemptFinder

Test file: src/posting/deliveries/tests/attempt-finder.test.ts

### findByMedia and getLast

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
  is publishing again, with the same key, no failure and a second attempt
  keeps the uploads of the first attempt
post in publishing, unknown or published
  throws PostingRefusal, and adds no attempt
```

### saveUpload, markCreateSent, markPublished, markFailed and markUnknown

Test file: src/posting/deliveries/tests/delivery-repository.test.ts

```text
upload saved: findDelivery returns it on its attempt, with the time, and whether it is edited
create marked as sent: the attempt has the time
create marked on an old attempt, or on a post no longer publishing: throws
published: has the link, the server's time and the attempt that uploaded its media
published with no time from the server: has the time of saving
published with media of no attempt: is that of the attempt given
published after being unknown: has no doubt
failed after being unknown: has its failure, and no doubt
unknown: has its doubt
mark a published post failed or unknown: leaves it published
mark an attempt that is no longer the last: changes nothing
```

### findDelivery, listDeliveries and isLocked

Test file: src/posting/deliveries/tests/delivery-repository-read.test.ts

```text
post never sent: findDelivery returns null, and isLocked false
listDeliveries: returns each with its attempts oldest first, and their uploads by position
isLocked: true for publishing, unknown and published, false for failed
```

### interruptAll

Test file: src/posting/deliveries/tests/delivery-repository-read.test.ts

```text
one post in each state
  makes the publishing one unknown, saying Cullgull stopped
  returns it and the one unknown before, and changes no other
```

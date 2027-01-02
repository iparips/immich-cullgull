---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests: Publishing

All test files are in src/posting/publishing/tests.

## PostContent

### buildFrom, hasPhotosOf and isSameAs

Test file: post-content.test.ts

```text
group over the server's limit: holds the first photos alone
other alt text or caption: has the same photos, and is not the same
other key, or another order: has not the same photos
```

## PublishGuard

Test file: publish-guard.test.ts

### refuseOtherPhotos

```text
photos and account as confirmed, with another text: passes
other photos than the server's, or another order: throws, saying the photos have changed
another account connected, or none: throws, saying another one is connected
ID of no group, or of a published post: throws PostingRefusal.notHere
group publishing or unknown: throws, saying it can no longer be changed here
```

### check

```text
group in order, with access that expires soon, and nobody at the page: gives the account, the caption and the photos that go
group with a problem: throws its message
no account, no session, or access expired: throws, asking to connect again
caption or alt text is not the one confirmed: throws, saying the group changed
```

## PreparedFileReader.readFiles

Test file: prepared-file-reader.test.ts

```text
two photos: gives their bytes in order, named photo-1.jpg and photo-2.jpg, with their alt text
```

## PostPublisher.publish

Test file: post-publisher.test.ts, against aPublishingSide

```text
session = openSession, then with no await: plan = guard.check, begin
then in the background: runner.run, and checker.check if it ended unknown
```

```text
group in the database, with no page involved
  resolves before the first request, and ends published
group with a problem
  throws, with no state saved and nothing sent
caption saved by another tab while the session was being opened
  throws, with no state saved and nothing sent
refresh that changes the photos while they are being prepared
  sends the ones it began with
answer to the final request lost
  looks for the post, once
two publishes of one group at once
  the second throws, and the server holds one post
```

## ConfirmedPostPublisher.publish

Test file: confirmed-post-publisher.test.ts

```text
confirmed content
  saves its caption and alt texts, then publishes the post
other photos than the server's, or another order: throws, and saves nothing
another account than the one confirmed: throws, and saves nothing
post publishing: throws, and its caption stays
```

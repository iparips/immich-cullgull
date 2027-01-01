---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Publishing

All test files are in src/posting/publishing/tests.

## PublishGuard.check

Test file: publish-guard.test.ts

```text
group in order: returns its photos, only as many as the server takes
post unknown to the database, or not in view: throws PostingRefusal
key, photo or order differs from the server's: throws, saying the photos changed
problem in the confirmed text: throws its message
access expired or unreadable: throws, asking to connect again
access expiring soon: passes
```

## PostPublisher.publish

Test file: post-publisher.test.ts

```text
guard, read all files, refuse if locked, save texts, begin, then run in the background
if it ends unknown: UnknownPostChecker.check
```

```text
prepared file cannot be made
  throws, with no state saved and nothing sent
confirmed post
  saves its caption and alt texts, and resolves before the first request
answer to the final request lost
  looks for the post, once
two publishes of one group at once, with different captions
  the second throws, the server holds one post, and the first caption stays
```

## AttemptRunner.run

Test file: attempt-runner.test.ts, against aFakePixelfedServer and openTestDatabase.

```text
every request succeeds
  uploads in order, each named photo-{position}.jpg, then makes one post, and is published with its link
  has saved each media ID before the next request goes out
  has saved create_sent_at before the final request goes out
account is another, or its token is refused
  fails before any upload
second upload refused
  fails with the server's message, naming the photo, and makes no post
final request refused
  fails with the server's message
final request lost
  is unknown
saving create_sent_at fails
  fails, and never sends the final request
saving the published state fails
  is unknown
Pixelfed answers with a post an earlier attempt made
  is published under that attempt
```

## A crash after each save

Test file: crash-recovery.test.ts. Each case runs an attempt whose database stops accepting changes at one point. A new set of classes then opens the same database and calls UnknownPostChecker.recover (Posting, new).

```text
stopped after begin, and after an upload
  becomes failed, and publishing again leaves one post on the server
stopped after create_sent_at, before the server made the post, 11 minutes later
  becomes failed, and publishing again leaves one post
stopped after the server made the post
  becomes published, with its link and nothing sent again
stopped after create_sent_at, 9 minutes later
  stays unknown, and publishing is refused
```

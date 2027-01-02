---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests: Looking for a Lost Post

All test files are in src/posting/publishing/tests.

## LostPostFinder.find

Test file: lost-post-finder.test.ts, against aFakePixelfedServer

```text
any page holds a media ID of any attempt: found
ran out of posts, or reached a day before the first attempt: go on
final request sent under 10 minutes ago: unsure
first upload under 110 minutes old and not unused: unsure
absent
```

```text
post holds media of the first of two attempts: found
post is on the second page: found
oldest post read is a day older than the first attempt: reads no further
25 pages read without an end: unsure
page holds a post that cannot be read: unsure, and never absent
final request sent 9 minutes ago: unsure, with the whole minute after which to check again
upload is unused: absent
upload is taken: unsure
upload is 2 hours old: absent, without asking for it
final request never sent: absent at once, without asking for an upload
a page, or the upload, cannot be read: unsure, with the status
a page answers 401: unsure, asking to connect the account again
```

## UnknownPostChecker.check and recover

Test file: unknown-post-checker.test.ts

```text
found: published with its link
absent: failed, saying it can be published again
unsure: stays unknown, with the reason
another account connected, or none that can be read: stays unknown, naming the account, with nothing sent
account replaced while its token was being opened: stays unknown, with nothing sent
post is not unknown: throws PostingRefusal, saying it is settled
published again while a slow look ran: the look changes nothing
recover: interrupts, then checks each, and goes on when one is unsure
recover fails: logs the error's name, and does not throw
```

## PublishingLogger

Test file: publishing-logger.test.ts

```text
each method: writes its line at its level
none: holds a caption, an address, a username or the server's words
```

## PublishedRecorder.record

Test file: published-recorder.test.ts, with a real PreparedPhotoRepository over a folder of its own

```text
post published: its files are deleted, and those of an unpublished group stay, one of them for a photo in both
files cannot be deleted: the post is published, and the log says so
state cannot be saved: throws, and deletes nothing
```

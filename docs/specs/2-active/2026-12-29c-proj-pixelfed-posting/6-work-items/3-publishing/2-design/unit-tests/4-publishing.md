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

### readContent

```text
group never sent, or failed: gives its content
ID of no group, or of a published post: throws PostingRefusal.notHere
group publishing or unknown: throws, saying it can no longer be changed here
```

### check

```text
group in order, with access that expires soon: gives the plan
group with a problem: throws its message
no account, access expired, or a token that cannot be read: throws, asking to connect again
group changed while the token was being opened: the plan holds it as it was before
```

### refuseChanged

```text
nothing changed: passes
caption, alt text, photo or order changed: throws, saying the group changed
another account connected, or none: throws the same
```

## PreparedFileReader.readFiles

Test file: prepared-file-reader.test.ts

```text
two photos: gives their bytes in order, named photo-1.jpg and photo-2.jpg, with their alt text
photo no longer in view: throws PostingRefusal
```

## PostPublisher.publish

Test file: post-publisher.test.ts, against aPublishingSide

```text
plan = guard.check, files = readFiles, guard.refuseChanged, begin
then in the background: runner.run, and checker.check if it ended unknown
```

```text
group in the database, with no page involved
  resolves before the first request, and ends published
prepared file cannot be made
  throws, with no state saved and nothing sent
caption changed while the files were being read
  throws, with no state saved and nothing sent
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

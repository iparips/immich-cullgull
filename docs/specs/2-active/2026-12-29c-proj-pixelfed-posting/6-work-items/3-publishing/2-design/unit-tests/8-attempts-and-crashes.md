---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: An Attempt, And A Crash In It

All test files are in src/posting/publishing/tests.

## AttemptRunner.run

Test file: attempt-runner.test.ts, against aFakePixelfedServer and openTestDatabase

```text
every request succeeds
  uploads in order, then makes one post, and is published with its link
  has saved each media ID before the next request goes out
  has saved create_sent_at before the final request goes out
picture cannot be made, since Immich does not answer
  fails with its message, and asks Pixelfed for nothing
token belongs to another account, or is refused
  fails before any upload
second upload refused
  fails, naming photo 2 and the server's message, and makes no post
final request refused
  fails with the server's message
final request lost
  is unknown, saying the server did not say
saving create_sent_at fails
  fails, and never sends the final request
saving the published state fails
  is unknown, saying the answer could not be saved
Pixelfed answers with a post an earlier attempt made
  is published under that attempt
```

## FailureMessages.describe and describePhoto

Test file: failure-messages.test.ts

```text
server gave its words: names the host and quotes them
server gave none, or did not answer: gives the error's own message
PostingRefusal or ImmichError: gives its own message
another kind of error: says the server log names it
```

## A Crash After Each Save

Test file: crash-recovery.test.ts. Each case publishes with PostPublisher.publish (Posting, new), so no page is involved. The database stops accepting changes at one point. A second aPublishingSide on the same database is the restart, and runs UnknownPostChecker.recover (Posting, new).

```text
stopped after begin, and after an upload
  becomes failed, and publishing again leaves one post on the server
stopped after create_sent_at, before the server made the post, 11 minutes later
  becomes failed, and publishing again leaves one post
stopped after the server made the post
  becomes published, with its link and nothing sent again
stopped after create_sent_at, 9 minutes later
  stays unknown, and PostPublisher.publish throws
stopped after the server made the post, and the restart finds another account connected
  stays unknown, and PostPublisher.publish throws
```

Every case ends by counting the posts aFakePixelfedServer holds. None may find two.

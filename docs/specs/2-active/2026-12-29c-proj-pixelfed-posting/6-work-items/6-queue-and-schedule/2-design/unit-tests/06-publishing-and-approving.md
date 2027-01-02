---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Publishing And Approving

## Table of Contents

1. [AttemptFaults](#attemptfaults)
2. [PublishGuard](#publishguard)
3. [PostPublisher](#postpublisher)
4. [ConfirmedTextSaver](#confirmedtextsaver)
5. [QueueApprover](#queueapprover)
6. [RetryTimes](#retrytimes)

## AttemptFaults

### AttemptFaults.find

publishing/failures/tests/attempt-faults.test.ts

One case for each entry of the table in [03-one-group-per-time.md](../03-one-group-per-time.md#whose-fault-a-failure-is): each status it names, for Immich and for Pixelfed, and each other kind of error. In the prepare step that is one with a code, such as ENOENT, and one without, as sharp throws.

AttemptRunner.run and PhotoSender.send gain one case each in attempt-runner.test.ts: a failure saves its fault, for another account access. AttemptFailure.buildFrom is covered there. UnknownPostChecker.check gains one in its test: absent is saved as the fault.

## PublishGuard

publishing/tests/publish-guard.test.ts

### PublishGuard.check

```text
each refusal
  has its kind: access or group
a locked group
  throws a PostingRefusal with no kind
```

### PublishGuard.refuseUnready

```text
access has expired
  passes
a problem
  throws its text
publishing, unknown or published
  throws locked
```

## PostPublisher

### PostPublisher.start

publishing/tests/post-publisher.test.ts

```text
a posting time
  the attempt holds it
  the post is publishing when start returns
PostPublisher.publish
  saves no posting time
```

## ConfirmedTextSaver

### ConfirmedTextSaver.save

publishing/tests/confirmed-text-saver.test.ts takes over the cases on saving and on other photos from confirmed-post-publisher.test.ts. That one keeps one case for ConfirmedPostPublisher.publish: it saves, then publishes what was confirmed.

## QueueApprover

### QueueApprover.approve

schedule/tests/queue-approver.test.ts

```text
ready
  saves the texts, and goes last in the Queue with its photos
a problem, other photos, or publishing
  throws, and is not queued
failed before
  is queued
access has expired
  is queued
```

## RetryTimes

### RetryTimes.findNext

schedule/tests/retry-times.test.ts

```text
just after the first try
  gives 5 minutes after it
after 5, and after 50 minutes
  gives 30 minutes, and 2 hours
after 2 hours
  gives null
```

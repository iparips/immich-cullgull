---
created: 2027-01-02
updated: 2027-01-02
---

# Build Test Coverage: Queue and Schedule

Coverage is strong: every scenario in the test plan has a test, but for part of one on DeliveryRepository.markFailed (Posting). This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. Each [n] is explained under [what is left open](#what-is-left-open).

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Pages["QueuePage, ApproveRow, PostingTimesForm [Posting, new]<br/>Responsibility: show the Queue, approve a group, and choose the posting times"]
    Inbox["QueueLines, GroupReasonFinder [Posting, new in part]<br/>Responsibility: find what the Queue needs from the user"]
    Hooks["useQueue, useQueueOrder, useQueuePoll, QueueText, TurnText [Posting, new]<br/>Responsibility: send each change, and word what the Queue does"]
    Routes["QueueController, PostingTimesController, PostController [Posting, new in part]<br/>Responsibility: answer the page"]
    Approver["QueueApprover [Posting, new]<br/>Responsibility: put a confirmed group in the Queue"]
    Schedule["SchedulePulse, ScheduleRunner, TurnRunner, TurnPlanner, TurnTrier, TurnRecorder [Posting, new]<br/>Responsibility: send one group for each posting time"]
    Queue["QueueRepository, TurnRepository, QueueSwitch, QueueReconciler, QueueViewReader [Posting, new]<br/>Responsibility: keep the approved groups, the pause and the latest turn"]
    Times["PostingCalendar, ZoneClock, PostingTimesRepository [Posting, new]<br/>Responsibility: turn days, a time and a zone into moments"]
    Publishing["PostPublisher, PublishGuard, ConfirmedTextSaver, AttemptFaults [Posting, new in part]<br/>Responsibility: publish a group, and say whose fault a failure was"]
    Deliveries["DeliveryRepository, AttemptFinder [Posting, new in part]<br/>Responsibility: refuse a second group for one posting time"]
    Importer["AlbumImporter [Posting]<br/>Responsibility: read the album, and tell the Queue"]

    Pages & Inbox --> Hooks
    Hooks --> Routes
    Routes --> Approver & Queue & Times
    Approver --> Publishing & Queue
    Schedule --> Queue & Times & Importer & Publishing & Deliveries
    Importer --> Queue
    Queue --> Times & Deliveries
    Publishing --> Deliveries
```

Arrows: uses-relationship (client to supplier).

## ScheduleRunner.runDue, TurnRunner.run and TurnPlanner.plan

```text
[y] before the time, at it, three times passed, an empty Queue, paused
[y] no try yet, waiting, due again, tries used up, and still publishing
[y] published, refused, access lost, unknown, and a lost post looked for first
[y] stops at each step, sleep, a clock set back, "Publish now" at each moment, and random runs
[y] a turn that never ends throws
```

## TurnTrier.tryNext, TurnRecorder, SchedulePulse.start, RetryTimes.findNext and ScheduleLogger

```text
[y] the album not read, a photo joined, no caption, every group stopped, an edit just now
[y] "Pause", another account, expired access and "Publish now" while the album is read
[y] the first still publishing, two failures at one time, a server's fault, an error that is no refusal
[y] the trouble of a server's fault and of an unknown post
[n] the trouble of an absent post
[y] at once and 15 seconds after each end, no second run meanwhile, an error logged
[y] 5 minutes, 30 minutes, 2 hours, and none after
[y] how late a turn opened, how it ended, an album not read, a group stopped
```

## QueueRepository, TurnRepository, QueueStateRepository, QueueSwitch, QueueReconciler and QueueViewReader.read

```text
[y] added, added again, removed with and without a reason, arranged, edited, dismissed
[y] a turn opened, replaced, tried, in trouble and ended, and no change once it is over
[y] both saved or neither when the count fails
[y] pause, resume, restart and sign-in, by who paused it and who is connected
[y] another account by its ID, and by its server alone
[n] the early return of a sign-in while paused by another account
[y] photos changed, locked meanwhile, sent by hand, failed for a posting time, approved again
[y] dates with and without an open turn, published groups left out, names, the post of a turn
```

## DeliveryRepository.begin, findByPostingTime, markFailed and PostingSchema.migrate

```text
[y] another post published, publishing, unknown or failed for the time, or then sent by hand
[y] one that has not failed first, or else the one sent last
[y] the fault saved, and cleared when the post begins again
[n] the fault cleared by a settled post, straight from failed
[y] an old database gains the tables, and keeps what it held
```

## PostingCalendar, ZoneClock, PostingTimesReader.read, AttemptFaults.find, PublishGuard, PostPublisher.start and QueueApprover.approve

```text
[y] the day itself, the exact time, summer time, a time skipped, one that comes twice, another zone's day
[y] days out of order, none, and each body that cannot be read
[y] the fault of each kind of error
[y] each refusal with its kind, a locked group, and expired access let through on approval
[y] the posting time on the attempt, and none by hand
[y] approved, a problem, other photos, publishing, failed before, and a review ended or kept
```

## The Controllers, And The Page With Its Hooks, Words And Inbox

```text
[y] each route, a publishing group kept, a list that is no list of whole numbers, times saved then restarted
[y] a text or an order marks the group as edited, and a refused one does not
[y] "Publish now", "Suggest another" and a sign-in tell the Queue
[y] the next group at its top, the last one, left meanwhile, undone, undo refused, refused
[y] a drag, a fast drag, the same order, the keyboard, a group that left or joined
[y] the Queue the same, different, failed, and overtaken by a newer view
[y] the sentences for posting times, the count, each pause, and each end of a turn
[y] dates, each item of the menu, a problem, being sent, unknown, no access, access that expires
[y] approve on and off, taken out, why it left, and "Not published." hidden or shown
[y] the form unsaved, saved, refused and half typed, with the browser's zone kept in the list
[y] paused by itself and by the user, unsent, empty, a queued group that failed by each fault
```

## What Is Left Open

- TurnRecorder.recordTrouble (Posting, new) keeps the trouble of an absent post. A look right after an attempt comes too early to call a post absent, so the branch is not expected to run.
- QueueSwitch.handleSignIn (Posting, new) returns early while another account paused the Queue. Without that return the Queue still stays paused, and "Resume" sets the account.
- DeliveryRepository.markFailed (Posting) saves a fault that no test sees cleared by a settled post. A post leaves failed only by beginning again, which clears the fault, and that is tested.

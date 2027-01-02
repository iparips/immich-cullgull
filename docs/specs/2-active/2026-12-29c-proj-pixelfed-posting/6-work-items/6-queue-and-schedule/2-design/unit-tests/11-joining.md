---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Joining

Each joins the test file the class already has, but for queue-lines.test.ts. Every other test of both work items has to pass as it is after the rebase, but for what [the clashes](../09-joining.md#what-clashes) change.

## On The Server

### QueueApprover.approve

```text
a group to review that Mistral is still writing for
  ends the review, and an answer that comes later changes nothing
refused, since a problem stops it
  keeps the review
```

### ConfirmedPostPublisher.publish

```text
confirmed
  ends the review before it opens the session
```

### SuggestionController.suggest

```text
a queued group
  leaves the Queue with no reason, before the run starts
a locked one
  is refused, and stays where it is
```

### SuggestionController's Answer To An Opened Group

```text
a queued group
  answers with the view, and asks Mistral nothing
```

### QueueRepository.isQueued

```text
queued, and then taken out
  gives true, then false
```

### PostingServerFactory.build

```text
start
  marks the writing that was cut off as failed before any request is answered
a stop with a group queued and another being written
  the queued one goes out at its posting time, and the other asks for nothing
```

### PostingSchema.migrate

```text
a database at their version, with a suggestion in it
  gains this migration's tables and keeps the suggestion
```

## In The Inbox

### QueueLines.listUrgent and QueueLines.listOther

page/inbox/tests/queue-lines.test.ts

```text
paused by lost access, and by another account
  gives a line with its reason
paused by the user
  gives none, also when it is empty or a group is unsent
the last turn ended as unsent, and the next one is trying again
  names the first group in both
a first try that failed, with the next one ahead
  gives none
empty, with posting times, and without
  gives a line, and none
a group that left and has no photo in the album
  gives a line
```

### InboxLister.listLines

```text
a line of every kind
  gives them in the order access, pause, unsent, loose photos, empty Queue, left with no photo, groups
```

The pause and the two lines it hides need two views.

### GroupReasonFinder.find

```text
it left the Queue
  says so, before any problem
it was refused at a posting time
  says "Not published." with the reason
queued, and failed by a server's fault or unknown
  gives null
queued, with no caption
  gives the problem
```

## The Page

- QueuePlaces.findNextOpen: one to review comes before a nearer one that is not. None to review gives the next, as before.
- QueueText.describeOwnPause and QueueText.describeQueued: one case for each sentence.
- inbox-page.test.tsx: with no line, the page says how many are queued, with "Open Queue".
- approve.test.tsx: approving takes the blue outlines off and opens the next group to review.
- The suggestion row on a queued group says that the button takes it out of the Queue.

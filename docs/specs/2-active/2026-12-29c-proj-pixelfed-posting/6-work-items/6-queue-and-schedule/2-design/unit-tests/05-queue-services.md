---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: What Works On The Queue

## QueueSwitch

queue/tests/queue-switch.test.ts

One test for each filled cell of the table in [04-queue.md](../04-queue.md#pausing), and:

```text
resume without an account
  throws PostingRefusal
resume, restart, or a sign-in that starts it again
  counts from now, and closes an open turn
pause
  closes an open turn
pauseForOtherAccount
  the same account: gives false, and changes nothing
  another: gives true, and pauses
prepareForGroup
  an empty Queue: takes the account, and counts from now
  one with a group: changes neither
```

## QueueReconciler

queue/tests/queue-reconciler.test.ts

### QueueReconciler.handleImported

```text
nothing changed, or only the order the photos were taken in
  keeps it
a photo joined
  takes it out, and says so
it is publishing or unknown and its photos changed
  keeps it, and takes it out once it has failed
```

### QueueReconciler.dropSent

```text
published
  takes it out, with no reason
publishing or unknown by hand
  takes it out
failed at a posting time by its own fault, after "Pause" closed the turn
  takes it out
the same, and then approved again
  keeps it
unknown for a posting time, failed by a server, or failed before it was approved
  keeps it
```

## QueueViewReader

### QueueViewReader.read

queue/tests/queue-view-reader.test.ts

```text
two groups and posting times
  gives three dates
a turn waits for its next try
  the first date is that, and the second the next posting time
a turn is open with no next try
  the first date is when it opened
paused, or no posting times
  gives no dates
a group that is published but not yet taken out
  leaves it out
a removal of a group that was published since
  leaves it out
a removal of a group with no title
  names it by its tag
```

## AlbumImporter

### AlbumImporter.importChosen, importAlbum and importAfter

groups/tests/album-importer.test.ts

```text
the album was read
  tells the listener once, after everything is saved
Immich failed
  does not tell it
```

## PostsViewReader

### PostsViewReader.read

posts-view/tests/posts-view-reader.test.ts

```text
a queued group
  is in the Queue's view, and still among the groups
```

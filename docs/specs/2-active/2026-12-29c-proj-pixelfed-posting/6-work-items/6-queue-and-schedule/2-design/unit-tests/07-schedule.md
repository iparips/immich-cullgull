---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Schedule

## TurnPlanner

### TurnPlanner.plan

schedule/tests/turn-planner.test.ts

One case for each rule of the table in [03-one-group-per-time.md](../03-one-group-per-time.md#what-a-turn-does-next), and where two fit:

```text
published, and its next try is ahead
  ends
failed by the group, and its next try is ahead
  ends
unknown, and its next try is ahead
  waits
unknown, after the last try
  ends as unknown, with the post
failed by a server, after the last try
  ends as unsent
still publishing, and its next try is due
  waits
no try yet, and no next one
  tries
```

## TurnTrier

### TurnTrier.tryNext

schedule/tests/turn-trier.test.ts, over aSchedule (testUtils)

```text
the album cannot be read
  saves the trouble and the next try, and sends nothing
a photo joined the first group meanwhile
  sends the second
the first has no caption
  takes it out with that reason, and sends the second
every group is stopped
  ends as none
the first was edited 2 minutes ago
  waits until 5 minutes after the edit, and sends nothing
the first was edited before it was approved
  sends it
"Pause" is pressed while the album is read
  sends nothing
another account is connected
  pauses, and sends nothing
access has expired
  pauses, and the group stays first
"Publish now" began the first while the album was read
  sends the second
the first is still publishing since its end could not be saved
  sends the second, and keeps the first in the Queue
two groups failed at one posting time, the second by its own fault
  ends as refused, and the second leaves the Queue
```

## TurnRunner And ScheduleRunner

### TurnRunner.run and ScheduleRunner.runDue

schedule/tests/schedule-runner.test.ts, over aSchedule

```text
before the posting time
  does nothing
at it
  sends the first group, which leaves the Queue
three posting times have passed
  sends one
the Queue is empty
  sends nothing, also when a group is approved a minute later
paused
  sends nothing, and after "Resume" only from the next posting time
Pixelfed cannot be reached
  tries after 5 minutes, 30 minutes and 2 hours, then keeps the group first as unsent
  sends it at the next posting time
the server refuses the post
  the group leaves, and no other goes out at that time
the token was withdrawn
  pauses, and the group stays first
the answer is lost, and the post was made
  ends as published, and no second request is sent
the answer is lost, and no post was made
  sends it again after the look at 30 minutes, and ends as published
every look is unsure
  the group leaves as unknown after 2 hours
unknown, and the next posting time comes
  looks for it first, and sends the next group when it is found
new posting times while a turn waits
  closes the turn
"Pause" while the group is sent, and the server refuses it
  the group leaves the Queue
```

## SchedulePulse

### SchedulePulse.start

schedule/tests/schedule-pulse.test.ts, with fake timers and a mock runner

```text
started
  runs at once, and 15 seconds after each end
a run that takes a minute
  starts no second one meanwhile
a run that fails
  logs the error's name, and runs again
```

ScheduleLogger has no test of its own. schedule-runner.test.ts checks each line it logs once, and that no title, caption or photo name is among them.

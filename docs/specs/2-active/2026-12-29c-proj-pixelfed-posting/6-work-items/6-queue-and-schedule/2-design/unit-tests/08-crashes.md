---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: One Group, Through Everything

schedule/tests/one-group-per-time.test.ts, in the way of publishing/tests/crash-recovery.test.ts. Every test ends by counting the posts of FakePixelfedServer (testUtils).

## How A Stop Is Made

- `PRAGMA query_only = ON` makes the database take no more changes, so nothing the first side does later leaves a trace. A second aSchedule over the same database is the restart, after UnknownPostChecker.recover.
- Two groups are queued, for 18:00 each day. Each test moves the clock itself.

## ScheduleRunner.runDue, After A Stop

```text
stopped a minute before the posting time, and started a minute after
  sends the first group once
stopped after the turn is saved, before the album is read
  sends one group at the next try
stopped at an upload
  the look finds no post, and the group goes out once at the next try
stopped at the final request, which made no post, and started 11 minutes later
  the group goes out once at the next try
stopped after the post was made, before that was saved
  is published, sends no second request, and the second group waits for the next day
stopped after the post was saved, before the turn ended
  ends the turn, and the second group waits for the next day
stopped again at every try
  sends nothing more often than the saved tries allow
```

## ScheduleRunner.runDue, With The Clock

```text
asleep from before the posting time until the next morning
  sends one group, and the second at 18:00
asleep for three days
  sends one group
the clock set back two hours just after the post
  sends no second group at 18:00
the clock set back, then "Resume", then 18:00 comes again
  sends no second group for that time
```

## ScheduleRunner.runDue, With "Publish now"

```text
pressed on the first group while the turn reads the album
  that group goes out once, and the turn sends the second
pressed on the first group once the turn has begun it
  is refused with 409, and it goes out once
pressed on the second group at the same moment
  both go out, each once
pressed on the first group between two tries
  that group goes out once, and the next try sends the second
```

## A Random Run

One test with a fixed seed: 300 random steps over the same real classes, each a move of the clock, a stop, an outage, a lost answer, "Pause", "Resume" or "Publish now". After each step no group has two posts, and no posting time has two groups.

It uses a small generator of its own, so that a failure can be repeated from the seed. It must run in under 5 seconds. With fewer steps if need be.

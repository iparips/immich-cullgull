---
created: 2027-01-02
updated: 2027-01-02
---

# One Group For Each Posting Time

A turn is Cullgull's handling of one posting time. Everything here rests on three saves, and on [Never Posting Twice](../../3-publishing/2-design/02-double-posts.md), which stays as it is.

## Table of Contents

1. [What Is Saved, And When](#what-is-saved-and-when)
2. [When A Posting Time Has Come](#when-a-posting-time-has-come)
3. [What A Turn Does Next](#what-a-turn-does-next)
4. [One Try](#one-try)
5. [Whose Fault A Failure Is](#whose-fault-a-failure-is)
6. [Why It Holds](#why-it-holds)
7. [Clock Changes](#clock-changes)

## What Is Saved, And When

| Save                     | Holds                                                       | Made before                   |
|--------------------------|-------------------------------------------------------------|-------------------------------|
| TurnRepository.open      | The posting time, and that later ones count from now        | Anything is done for it       |
| TurnRepository.saveTry   | The first try's time, and when the next try is              | The album is read             |
| DeliveryRepository.begin | The attempt, with the posting time it serves, as publishing | The first request to Pixelfed |

The attempt is the only record of which group a posting time sent. It is saved in the same transaction that makes the post publishing, so no crash can part the two. The turn itself names no group until it ends.

begin also refuses when the last attempt of another post serves the same posting time, and that post has not failed. So the database itself never lets one posting time send a second group.

## When A Posting Time Has Come

SchedulePulse (Posting, new) calls ScheduleRunner.runDue, waits 15 seconds after it ends, and calls it again. It compares clock times and never sleeps until a posting time, so a computer that wakes late notices within 15 seconds.

1. Nothing happens while the Queue is paused.
2. The posting time due is the first one after the saved count-from moment. It has come once it is not later than now.
3. An empty Queue uses it up: count-from becomes now.
4. Otherwise TurnRepository.open saves the turn and sets count-from to now, in one transaction. However many posting times passed, they are one turn, named after the first.
5. A turn still open from an earlier posting time is replaced.

Count-from also becomes now when the posting times change, on "Resume", when the Queue starts again after a sign-in, and when a group joins an empty Queue. The first three close an open turn too. An attempt that is running then goes on, and is settled as below.

## What A Turn Does Next

TurnPlanner (Posting, new) decides from what is saved, and holds nothing. The first rule that fits wins. "Its post" is the one whose last attempt serves this turn's posting time.

| # | Saved                                                      | Next                                                                      |
|---|------------------------------------------------------------|---------------------------------------------------------------------------|
| 1 | Its post is published                                      | End as published. The group leaves the Queue                              |
| 2 | Its post failed, by the group's fault                      | End as refused. The group goes back to Groups                             |
| 3 | Its post failed, by lost access                            | End, and the Queue pauses itself                                          |
| 4 | Its post is unknown, and the user took it out of the Queue | End as unknown                                                            |
| 5 | The next try is later than now                             | Wait                                                                      |
| 6 | There was a try, and no next one is saved                  | End. An unknown post goes back to Groups, any other stays first as unsent |
| 7 | A queued post is unknown, from this turn or an earlier one | Look for it, by UnknownPostChecker.checkIfUnknown                         |
| 8 | Anything else                                              | Try                                                                       |

- A look first saves the next try, as a try does. Still unknown, the turn waits for that, or ends by rule 6.
- A look that settles the post sets the next try to now. A post that is absent is then sent again at once. One found from an earlier turn has left the Queue, so this turn sends the next group.
- The next try is the first of 5 minutes, 30 minutes and 2 hours after the first try that is still ahead, or none.
- After a restart the saved next try still holds. A group cut off before its final request is therefore sent again at that time, and a crash that repeats cannot send without pause.

## One Try

TurnTrier (Posting, new), in this order:

1. Save the try.
2. Read the album, which also takes changed groups out of the Queue. When that fails, save what was wrong and stop.
3. Open the session. Nothing is awaited from here until the attempt is saved.
4. Stop if the turn was closed meanwhile, by "Pause", "Resume" or new posting times.
5. Pause the Queue if the account is not the one it was approved for.
6. Take the first group. With none left, end the turn.
7. If its text or order changed after its approval and less than five minutes ago, save five minutes after that change as the next try, and stop.
8. PostPublisher.start (Posting, new) checks the group and saves the attempt. A group that a problem stops leaves the Queue with the reason, and step 6 takes the next. Lost access pauses the Queue.
9. Wait for the attempt to end, and for the look that follows a lost answer.

## Whose Fault A Failure Is

AttemptFaults (Posting, new) reads it from the error and the step, and the delivery keeps it.

| Fault  | When                                                                                                                                                            |
|--------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| server | No answer, or 408, 429 or 5xx. Immich: also 401 and 403. Pixelfed: also an answer that is not Pixelfed's, a redirect, and any other refusal to read the account |
| access | Pixelfed: 401 at any step, 403 when reading the account, or the token is for another account                                                                    |
| group  | Any other 4xx, a photo too large at the lowest quality, and a picture that cannot be made                                                                       |
| server | Anything else, such as a save that failed                                                                                                                       |
| absent | A look found no post. Set by UnknownPostChecker.check alone                                                                                                     |

A refusal with 429 counts as the server's fault at the final request too. It is certain that it made no post.

## Why It Holds

| What happens                                         | Why one group goes out, once                                                                                                                                                  |
|------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| A stop just before the posting time                  | Nothing is saved. The next start finds the time due and opens its turn                                                                                                        |
| A stop after the turn is saved, before the attempt   | The turn is open and no attempt serves it. It tries at its saved next try                                                                                                     |
| A stop while sending                                 | UnknownPostChecker.recover marks the post unknown and looks for it, before the schedule starts. Found: rule 1. Absent: sent at the next try. Unsure: rules 5 to 7             |
| A stop after the post was made, before that is saved | As above. The attempt's media IDs find the post                                                                                                                               |
| A stop after the post is saved, before the turn ends | Rule 1 ends the turn at the next start                                                                                                                                        |
| Sleep, or days switched off                          | One turn covers every time that passed                                                                                                                                        |
| The computer's clock set back                        | Count-from stays ahead, so no time is due twice. After "Resume" the same time could come again, and begin then finds the attempt that served it                               |
| "Publish now" on the same group                      | begin makes a post publishing in one SQL statement, and only the first call finds it unsent. Where "Publish now" wins, the group leaves the Queue and the turn takes the next |
| "Publish now" on another group                       | It serves no posting time, so the turn is not used up. Both go out                                                                                                            |
| A retry                                              | It starts only from failed, which means that no post exists                                                                                                                   |
| Two calls of runDue at once                          | SchedulePulse starts the next only after the last has ended                                                                                                                   |
| Two copies of Cullgull                               | Only the one that holds the port starts the schedule                                                                                                                          |

## Clock Changes

PostingCalendar (Posting, new) turns a day and a clock time in the saved zone into a moment, with Intl alone. The container's own zone plays no part.

- It reads the zone's offset a day before and a day after, and keeps the moment that shows the wanted clock time. Where two do, as when clocks go back, it takes the earlier.
- Where none does, as when clocks go forward, it takes the minute of the jump.
- Each day gives one moment, and only moments after count-from are due. So a repeated hour sends nothing the second time.

A trial on 2 January 2027 gave the right moments in Node 22 and Bun 1.3, for Europe/Paris in both directions and for Australia/Lord_Howe, which moves by half an hour. 300 dates took under 40 ms.

The turn rules were tried too, in a throwaway model of this page: 30,000 runs of forty days, with 170,000 stops at random points, outages, lost answers, sleep, pauses, the clock set back and posts by hand. No group went out twice, and no posting time sent two. Leaving out rule 1, the saved posting time or the ten minutes' wait made the model fail.

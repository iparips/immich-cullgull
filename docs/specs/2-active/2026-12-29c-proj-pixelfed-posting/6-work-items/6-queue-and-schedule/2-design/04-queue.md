---
created: 2027-01-02
updated: 2027-01-02
---

# The Queue

## Table of Contents

1. [Approving](#approving)
2. [Leaving The Queue](#leaving-the-queue)
3. [Pausing](#pausing)
4. [Dates](#dates)
5. [Clock Changes](#clock-changes)
6. [The Tables](#the-tables)
7. [The Requests](#the-requests)

## Approving

The page sends what "Publish now" sends: the account, the caption, and each photo with its alt text and picture key. QueueApprover (Posting, new) then does all of this with nothing awaited in between:

1. ConfirmedTextSaver (Posting, new) refuses with 409 when the account or the photos are no longer those, and otherwise saves the texts. ConfirmedPostPublisher (Posting) now does its first half through it.
2. PublishGuard.refuseUnready (Posting, new) refuses a group that is publishing, unknown or published, and one that a problem stops. Expired access is no reason.
3. The group joins the end of the Queue, with its approved photos. Any reason it left for before is deleted.

Approving a queued group again keeps its place. It takes the photos anew, and counts as done with the text.

## Leaving The Queue

| What takes it out                                | Reason kept                                                                                         |
|--------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| "Take out of the Queue", or "Undo"               | None                                                                                                |
| "Publish now"                                    | None                                                                                                |
| It was published                                 | None                                                                                                |
| A photo joined, went or was edited               | A photo joined it. / A photo left it. / A photo was edited. / Its photos changed, where several fit |
| No photo of it is in the album                   | None of its photos is in the album now.                                                             |
| A problem stopped it at a posting time           | The problem's own text, as its page lists it                                                        |
| The server refused it, or a photo cannot be made | None here. The delivery keeps it as failed                                                          |
| Still unknown after the last look                | None here. The delivery keeps it as unknown                                                         |

- The approved photos are the ID and the picture version of each photo in the group, in no order. A change of order, text, title, camera details or server limits is not among them.
- QueueReconciler (Posting, new) compares them at the end of every reading of the album, inside AlbumImporter (Posting). So "Refresh", another album, a changed group and a posting time all pass through it.
- It leaves a group that is publishing or unknown alone. The first reading after that is settled compares it.
- QueueReconciler.dropSent looks at each group that was sent after its approval. It takes out one that is published, one sent by hand that has not failed, and one that failed by its own fault at a posting time. That covers a stop before the removal, and an attempt that ended after "Pause". ScheduleRunner.runDue calls it first each time, paused or not.
- A reason is shown until the group is approved again or published, or "Dismiss" is pressed.

PostController (Posting) tells the Queue after it saves a caption, an alt text or an order. Only a change after the approval counts for [D17](../1-requirements/3-decisions.md), since approving says that the text is done.

## Pausing

The Queue keeps who paused it, and the account it was approved for.

| Event                                         | Queue was running           | Paused by the user | Paused by lost access  |
|-----------------------------------------------|-----------------------------|--------------------|------------------------|
| "Pause"                                       | Paused by the user          | -                  | -                      |
| "Resume"                                      | -                           | Runs               | Runs                   |
| Lost access at a posting time                 | Paused by lost access       | -                  | -                      |
| Sign-in with the same account                 | Runs                        | Stays              | Runs                   |
| Sign-in with another, while groups are queued | Paused by the other account | The same           | The same               |
| Sign-in with another, with an empty Queue     | Runs, for that account      | Stays              | Runs, for that account |

- A Queue paused by another account runs again on "Resume" alone, which takes the account connected then.
- TurnTrier (Posting, new) compares the accounts again at each try, in case Cullgull stopped between the sign-in and the pause.
- "Resume" is refused with 409 when no account is connected.

## Dates

QueueViewReader (Posting, new) works out a date for each place, and one more for a group that would join.

- While a turn is open, the first place has its next try, or the moment it opened when it is being sent. The others follow from count-from.
- Without posting times, and while paused, there are no dates.
- Dates belong to places, so the page can show them as a group is dragged without asking the server.

## Clock Changes

PostingCalendar (Posting, new) turns a day and a clock time in the saved zone into a moment, with Intl alone. The container's own zone plays no part.

- It reads the zone's offset a day before and a day after, and keeps the moment that shows the wanted clock time. Where two do, as when clocks go back, it takes the earlier.
- Where none does, as when clocks go forward, it takes the minute of the jump.
- Each day gives one moment, and only moments after count-from are due. So a repeated hour sends nothing the second time.

A trial on 2 January 2027 gave the right moments in Node 22 and Bun 1.3, for Europe/Paris in both directions and for Australia/Lord_Howe, which moves by half an hour. 300 dates took under 40 ms.

## The Tables

The sixth migration, or the next free number once the other work item is merged.

| Table or column       | Holds                                                                                                                                                  |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| posting_times         | One row: weekdays as JSON with 0 for Sunday, clock_time such as 18:00, time_zone                                                                       |
| queue_entry           | post_id, position, approved_photos as JSON, last_attempt_id at the approval or null, edited_at, null until text or order changes after the approval    |
| queue_removal         | post_id, reason, removed_at                                                                                                                            |
| queue_state           | One row: paused_by, count_from, account_server, account_id                                                                                             |
| turn                  | One row: due_at, opened_at, first_try_at, next_try_at, waits_for, trouble, trouble_since, outcome, post_id, ended_at. outcome is null while it is open |
| attempt.scheduled_for | The posting time it serves. Null for "Publish now"                                                                                                     |
| delivery.fault        | Whose fault a failure was. Null unless failed, and for a failure from before this migration                                                            |

Only the latest turn is kept, for the line on the Queue page. A new turn takes over trouble_since from one that ended unsent, so the page says since when the outage lasts.

## The Requests

| Request                       | Does                                                                                                   | Answers   |
|-------------------------------|--------------------------------------------------------------------------------------------------------|-----------|
| GET /api/queue                | Reads the Queue alone, for the poll                                                                    | QueueView |
| POST /api/queue/ID            | Approves. The body is that of "Publish now"                                                            | PostsView |
| DELETE /api/queue/ID          | Takes out, and 409 while it is publishing                                                              | PostsView |
| PUT /api/queue/order          | Saves the order. A queued group that it does not name goes last, and one that is not queued is ignored | PostsView |
| POST /api/queue/pause         | Pauses                                                                                                 | PostsView |
| POST /api/queue/resume        | Resumes                                                                                                | PostsView |
| DELETE /api/queue/removals/ID | Dismisses a reason                                                                                     | PostsView |
| PUT /api/posting-times        | Saves the days, the time and the zone. 400 for one that does not exist                                 | PostsView |

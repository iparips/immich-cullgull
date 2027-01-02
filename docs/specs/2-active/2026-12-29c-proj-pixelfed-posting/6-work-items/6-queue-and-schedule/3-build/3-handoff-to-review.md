---
created: 2027-01-02
updated: 2027-01-02
---

# Handoff to Review

Built 2 January 2027 on the branch queue-and-schedule, from base commit 6bd7ea9, which is origin/main at f7a7d35 plus four commits that hold this design. The gate `bun run build` passes: a script ran each of its steps on a clone, the independent ones side by side, with none left out.

## Departures on the Server

- delivery-statements.ts, queue-tables.ts, queue-stores.ts and immich-readers-factory.ts (Posting, new) are split out for length.
- TurnRecorder (Posting, new) keeps what a turn came to. TurnTrier and TurnRunner take it. It takes the group out of the Queue before it ends the turn.
- AttemptFinder.findByPostingTime (Posting, new) finds the attempt of a posting time.
- TurnRecorder also saves the trouble of an unknown and of an absent post.
- ScheduleLogger.logAlbumNotRead (Posting, new) takes the error.
- "Its photos changed." is the reason when several things changed at once.
- PostingSide (Posting) is a server and startFn, which main.ts calls. PostingServerFactory marks cut-off writing as failed in it before it awaits anything.
- StoresFactory.buildStores (Posting) also returns the parts of the Queue, and aSchedule takes the album as its fourth argument.
- The random run is in a test file of its own.

## Departures on the Page

- QueueApi (Posting, new), reached as PostsApi.queue, holds the calls on the Queue, since PostsApi grew past 120 lines. Both use JsonClient.putJson (Shared, new).
- TurnText (Posting, new) is a class apart from QueueText. It gives the sentence around the group's name, and TurnNote makes the link.
- QueueText.describeTimes takes no ZonedTimes.
- QueuePlaces (Posting, new) has no findNextDate, since QueueText.describeJoining reads the date. It gained listRemovalsOutsideAlbum and isRetried.
- useQueueOrder (Posting, new) keeps the user's order until it is saved. Without that, a fast drag lost its last move in the trial.
- A refusal is forgotten once another page opens. A refused "Undo" shows its reason in the notice.
- Approving opens the next group only from that group's own page, and scrolls to the top.
- The notice of an approval goes away once its group has left the Queue. In the trial it went on giving a date.
- SuggestionTick, AppBar, PageAccess and DragHandle (Posting, new) keep their callers within the limits.
- The Inbox keeps its heading "What needs you" and its number 0 when it is empty, as Suggested text and Inbox built them. Wireframe 15 draws neither.
- InboxRow (Posting) gets a key from its place in the list, since several lines now lead to the Queue.

## What Was Verified

- The signatures in src/posting and migration 5 were as the design read them. This migration is now the seventh.
- Nothing is awaited in TurnTrier between opening the session and DeliveryRepository.begin.
- With both rule 5 and the check in DeliveryRepository.begin removed, the random run failed in 5 of 8 seeds. With only one removed it did not fail. That was not tried again after late posts were added to the run, so it does not show that each holds alone.
- ConfirmedPostPublisher and QueueApprover end the review before anything is awaited.

## The Trial in Chrome

It ran against a made-up Immich, Pixelfed and Mistral, outside the repo.

- Before the join, the made-up Pixelfed held one post after a posting time with the page closed, two after a stop over a posting time, and three after a held answer and a kill. It still held three with Immich out of reach.
- After the join, "Suggest another" on a queued group put it back in Groups while the made-up Mistral was still writing.
- Opening a queued group asked Mistral for nothing.
- After the join, one posting time with six groups queued made one post.
- Seen only in unit tests: an unknown group, another account connected, a paused or unsent line in the Inbox, and "Every group is in the Queue".

## Left as It Is

- No test covers that DeliveryRepository.markFailed clears the fault of an attempt that becomes unknown or published afterwards.
- A 4xx answer that is not JSON counts as the server's fault.
- The text on access says "expires on" also after that day.
- The notice of an approval keeps its date when the posting times change afterwards.
- While the last queued group is being sent, the count gives its next try as the date the last one goes out.
- docs/user/posting/index.md is over 120 lines, and has no table of contents.

Findings cleared:

- max-lines, posting-schema.ts and DeliveryRepository: split out the tables and the statements
- max-lines and max-lines-per-function, PostServicesFactory: split out ImmichReadersFactory
- max-lines, PostsApi: split out QueueApi
- max-lines-per-function, TurnText.describe, useQueueOrder, useDrag, useQueue and usePublishing: split into smaller functions
- max-depth, TurnTrier: split the try from what it records
- complexity, QueueRow, PublishRow, App and SuggestionRow: split out a component each
- naming-convention, useQueue and useQueuePoll: take the object, and not its functions
- require-await, QueueController: return the promise
- no-restricted-imports, queue-parts.ts: builds the parts without the wiring
- coverage gate and fallow dupes, PostsApi.deleteJson: removed, since only QueueApi deletes
- fallow dupes, PostsApi.putJson and QueueApi.putJson: moved to JsonClient.putJson (Shared, new)

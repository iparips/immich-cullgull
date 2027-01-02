---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Server And The Page

## Table of Contents

1. [QueueController And PostingTimesController](#queuecontroller-and-postingtimescontroller)
2. [Changed Controllers](#changed-controllers)
3. [PostingServerFactory](#postingserverfactory)
4. [Words](#words)
5. [Hooks](#hooks)
6. [Views](#views)

## QueueController And PostingTimesController

server/controllers/queueing/tests/queue-controller.test.ts and posting-times-controller.test.ts, over aFakePostServices (testUtils)

```text
each route
  calls its service with what the request holds, and answers with the view
GET /api/queue
  answers with the Queue alone
taking out a group that is publishing
  throws locked
an order that is not a list of whole numbers
  throws BadRequest, from RequestTexts.readNumbers
posting times
  are saved, and then the Queue restarts
```

## Changed Controllers

- ConnectionController.finishSignIn, in connection-controller.test.ts: calls QueueSwitch.handleSignIn after a sign-in that worked, and not after one that failed.
- PostController.saveCaption, saveAltText and saveOrder, in post-controller.test.ts: each marks the group as edited, and a refused one does not.
- PublishController.publish, in publish-controller.test.ts: takes the group out of the Queue once started, and not when refused.

## PostingServerFactory

### PostingServerFactory.build

wiring/tests/posting-server-factory.test.ts

```text
start, with an unknown post and a posting time that has come
  looks for the post before it reads the album
a group approved by request, and its posting time
  goes to Pixelfed
```

## Words

- QueuePlaces, in page/tests/queue-places.test.ts: one case for each method, and for QueuePlaces.findNextOpen the last group, the only one, and one that is unknown.
- QueueText, in page/hooks/queueing/tests/queue-text.test.ts: one case for each sentence in [05-pages.md](../05-pages.md).
- ZonedTimes.withZoneOf, in page/tests/zoned-times.test.ts: with a saved zone, and without.

## Hooks

- useQueuePoll, in page/hooks/queueing/tests/use-queue-poll.test.ts, with fake timers: reads the whole view only when the Queue differs, asks again after a failure, and drops an answer that a newer view overtook.
- useQueueOrder, in use-queue-order.test.ts there: saves once when a drag ends, saves nothing when the order is the same, and saves on each step from the keyboard.
- useQueue, in use-queue.test.ts there: after an approval it opens the next group, or the Queue, and "Undo" takes it out. A refusal is kept, and the group stays open.
- useDrag, in page/hooks/reordering/tests/use-drag.test.ts: calls onDrop once at the end, and reads the attribute it was given. useAddress, in page/hooks/tests/use-address.test.ts: #/queue.
- usePublishing, in page/hooks/sending/tests/use-publishing.test.ts: Publishing.buildRequest gives the account and what is on the screen, without the photos past the limit.
- DeliveryViewBuilder.build, in posts-view/tests/delivery-view-builder.test.ts: a failed delivery passes on its fault.
- PostsApi, in page-api/tests/posts-api.test.ts: each of the eight new methods sends its method, path and body.

## Views

Each renders the whole page with renderPosts, from page/views/group-pages/tests/render-posts.tsx.

page/views/queue-pages/tests/queue-page.test.tsx

```text
twelve groups with posting times
  shows each with its date, and when the last goes out
each item of the menu
  sends its request
a group with no caption
  shows the problem, and "Publish now" is off
paused by each of the three
  says why, and offers "Resume"
a group that is being sent
  shows its progress, with no handle and no menu
a group that left and is not in the album
  is named, until "Dismiss"
```

page/views/group-pages/tests/approve.test.tsx

```text
approved
  sends what is on the screen, opens the next group, and shows the notice
"Undo" there
  takes it out
the last group approved
  opens the Queue
a problem, or the photos being reordered
  turns the button off
access has expired
  leaves it on, and "Publish now" off
a queued group
  offers to take it out, and says when it goes out
one that left the Queue
  says why
```

page/views/settings-pages/tests/posting-times-form.test.tsx

```text
nothing saved yet
  shows no day, 18:00 and the browser's zone
a day ticked
  saves all three, and shows when the next group goes out
refused
  says that it is not saved
```

groups-page.test.tsx gains a queued group that is left out, one that left the Queue, and every group queued. page-bar.test.tsx gains the number. app.test.tsx gains times in the saved zone.

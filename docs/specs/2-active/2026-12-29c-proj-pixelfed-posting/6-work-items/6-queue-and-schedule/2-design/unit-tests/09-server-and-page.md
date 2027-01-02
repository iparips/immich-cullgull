---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Server, Words And Hooks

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
- QueueText, in page/hooks/queueing/tests/queue-text.test.ts: one case for each sentence in [05-pages.md](../05-pages.md). QueueText.describeExpiry has access that ends after the last date, and before it.
- ZonedTimes.withZoneOf, in page/tests/zoned-times.test.ts: with a saved zone, and without.

## Hooks

- useQueuePoll, in page/hooks/queueing/tests/use-queue-poll.test.ts, with fake timers: reads the whole view only when the Queue differs, asks again after a failure, and drops an answer that a newer view overtook.
- useQueueOrder, in use-queue-order.test.ts there: saves once when a drag ends, saves nothing when the order is the same, and saves on each step from the keyboard.
- useQueue, in use-queue.test.ts there: after an approval it opens the next group, or the Queue, and "Undo" takes it out. A refusal is kept, and the group stays open.
- useDrag, in page/hooks/reordering/tests/use-drag.test.ts: calls onDrop once at the end, and reads the attribute it was given. useAddress, in page/hooks/tests/use-address.test.ts: #/queue.
- usePublishing, in page/hooks/sending/tests/use-publishing.test.ts: Publishing.buildRequest gives the account and what is on the screen, without the photos past the limit.
- DeliveryViewBuilder.build, in posts-view/tests/delivery-view-builder.test.ts: a failed delivery passes on its fault.
- PostsApi, in page-api/tests/posts-api.test.ts: each of the eight new methods sends its method, path and body.

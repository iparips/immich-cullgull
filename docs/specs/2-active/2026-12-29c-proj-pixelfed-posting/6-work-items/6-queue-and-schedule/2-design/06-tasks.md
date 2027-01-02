---
created: 2027-01-02
updated: 2027-01-02
---

# Tasks

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 148b926. Paths are from src/posting. Every class is Posting's.

1. Move error-cause.ts and failure-messages.ts, with their tests, to publishing/failures, with an index. Nothing else changes.
2. Add the settings package: the posting times, ZoneClock and PostingCalendar. Add the migration with all its tables and columns.
   - store/posting-schema.ts:67-81 - the statements and MIGRATIONS
   - store/tests/posting-schema.test.ts:55-63, 94 and 116 - the tables and the version
3. Keep the fault of a failure and the posting time of an attempt.
   - deliveries/delivery-repository.ts:15-23, 30-32, 74-83 and 116-120
   - deliveries/delivery-rows.ts:17-42 and 79-103, and models/attempt.ts and models/delivery.ts
   - publishing/models/attempt-failure.ts:6-21, photo-sender.ts:55 and 72, attempt-runner.ts:80-86 and looking/unknown-post-checker.ts:97-101
   - The tests that call begin: publishing/tests/publish-guard.test.ts:30, attempt-runner.test.ts:222, published-recorder.test.ts:39 and confirmed-post-publisher.test.ts:60, publishing/looking/tests/unknown-post-checker.test.ts:43, posts-view/tests/posts-view-reader.test.ts:52, wiring/tests/posting-server-factory.test.ts:108, deliveries/tests/delivery-repository-begin.test.ts:17, 32, 51, 65 and 80, and deliveries/tests/open-deliveries.ts:18
   - testUtils/publish-post.ts:11 and a-delivery.ts:21-46
4. Tell refusals apart, and let a group be published with nobody at the page: PublishRefusal, PublishOrder, PostPublisher.start, PublishGuard.refuseUnready and ConfirmedTextSaver.
   - publishing/publish-guard.ts:42-80, post-publisher.ts:32-44 and confirmed-post-publisher.ts:17-32
   - wiring/publishing-factory.ts:51-60, and testUtils/a-publishing-side.ts:99-103
5. Add the queue package, its view, and ImportListener.
   - groups/album-importer.ts:24-28 and 57-65, with groups/tests/album-importer.test.ts:41 and group-changer.test.ts:52
   - posts-view/posts-view-reader.ts:25-27 and 44-51, with its test:67-70 and its two toEqual on a whole view, and wire/models/posts-view.ts
   - wiring/post-services-factory.ts:57-103, and the new queue-factory.ts
   - testUtils/a-view-reader.ts:16-21, a-publishing-side.ts:51-60 and a-posts-view.ts:33-50, and the new queue-parts.ts
6. Add the schedule package, with 08-crashes.md's tests, and aSchedule in testUtils.
7. Add the routes and the wiring. src/main.ts starts the schedule.
   - server/controllers/post-services.ts:15-29, request-texts.ts:15-23 and connection-controller.ts:29-57, and server/index.ts
   - server/controllers/post-controller.ts:67-89, and sending/publish-controller.ts:38-41
   - wiring/posting-server-factory.ts:55-93, posting-side.ts:5-9, the new schedule-factory.ts, and wiring/tests/posting-server-factory.test.ts
   - server/controllers/tests/connection-controller.test.ts:23, and testUtils/fake-post-services.ts:40-58
   - src/main.ts:55-56
8. Add the posting times to Settings, and show every time in the saved zone.
   - page-api/posts-api.ts:86-89, and testUtils/a-posts-api.ts:41-47
   - page/zoned-times.ts:12-17, page/views/app.tsx:20-46, current-page.tsx:41-42 and settings-page.tsx
9. Add the Queue page, its number in the bar and its poll, and leave the queued groups out of Groups.
   - page/hooks/use-address.ts:3-18, use-posts.ts:21-36 and reordering/use-drag.ts:9-32, with use-reordering.ts:28
   - page/views/page-bar.tsx:5-20, group-pages/groups-page.tsx:19-41, group-list.tsx:7-29 and ungrouped-pages/ungrouped-page.tsx:51
10. Add approving: the buttons and the line on a group's page, the next group, and the notice with "Undo".
    - page/hooks/sending/use-publishing.ts:10-52, page/views/group-pages/group-editor.tsx:21-66 and sending/publish-row.tsx:9-47
    - posts-view/delivery-view-builder.ts and wire/models/delivery-view.ts, with its test:19, 30 and 44
    - The other tests that write out a DeliveryView: page/tests/group-contents.test.ts:26, page/hooks/sending/tests/use-publishing-poll.test.ts:13, page/views/group-pages/tests/groups-page.test.tsx:11, page/views/ungrouped-pages/tests/show-published.test.tsx:79, page/views/sending/tests/publish-row.test.tsx:86 and render-group.tsx:29, server/controllers/tests/publish-controller.test.ts:83 and 85, and wiring/tests/posting-server-factory.test.ts:115
11. Change the docs, per [07-docs.md](07-docs.md). The project's sections go in a commit of their own.
12. Stop here until the code of Suggested text and Inbox is on main. Then rebase on it, and settle what clashes, per [09-joining.md](09-joining.md#what-clashes).
13. Let an approval end the review, and "Suggest another" take the approval back.
    - server/controllers/suggesting/suggestion-controller.ts, publishing/confirmed-post-publisher.ts, schedule/queue-approver.ts and page/queue-places.ts
14. Add the Queue to the Inbox.
    - page/inbox/inbox-lister.ts and group-reason-finder.ts, and page/views/inbox-pages/inbox-page.tsx
15. Change the docs for both, per [09-joining.md](09-joining.md#the-docs).

A package's index.ts arrives in the commit that first imports it. fallow refuses code that nothing uses, so a class or method whose first caller comes later waits for that commit. That holds for QueueSwitch.restart and QueueRepository.dismiss, among others. Commits 5 and 6 may have to become one for the same reason.

## Trying It In A Browser

After commit 10, try the page against the two made-up servers that [the tasks of Publishing](../../3-publishing/2-design/03-tasks-and-docs.md#trying-it-in-a-browser) describe. Keep clear of the user's container as they say.

- Choose a posting time two minutes ahead, approve two groups, and close the page. Count the posts the made-up Pixelfed holds after it: one.
- Stop the trial a minute before the next time, start it a minute after, and count one more.
- Have the made-up Pixelfed make the post and hold back its answer. Stop the trial meanwhile, and start it. Count one.
- Stop the made-up Immich over a posting time. The Queue has to say what it waits for and until when.
- Drag groups with the mouse, and move one with the arrow keys. Reload, and the order holds.
- After commit 14, add the made-up Mistral of [its tasks](../../7-suggested-text-and-inbox/2-design/7-tasks.md#trying-it-in-a-browser). Approve a group that is to review, then press "Suggest another" on it. The group has to be back in Groups before the answer comes.
- Compare each page with the [wireframes](wireframes/01-index.md).

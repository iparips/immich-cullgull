---
created: 2026-12-29
updated: 2027-01-02
---

# Tasks and Docs

Each commit leaves `bun run build` green on its own. Line numbers were read at commit f5365b1. Every class named here is Posting's and new, unless the [interfaces](interfaces/1-index.md) say it changes.

1. Add src/posting/pixelfed/posts.
   - src/posting/pixelfed/index.ts
2. Add the fifth migration and src/posting/deliveries.
   - src/posting/store/posting-schema.ts:42-54 - the statements and MIGRATIONS
   - src/posting/store/tests/posting-schema.test.ts:72-73 and 94-95 - the tables and the version
3. Sort the posts into Groups and the History, with the view's new fields.
   - src/posting/posts-view/posts-view-reader.ts:17-95, with its test
   - src/posting/wire/models/posts-view.ts:6-43, and src/posting/testUtils/a-posts-view.ts:4-45
   - src/posting/wiring/post-services-factory.ts:53-71 and 91-97
4. Add PublishingLogger, LostPostFinder, PublishedRecorder and UnknownPostChecker, with aFakePixelfedServer. The gate refuses it before a test uses it.
5. Add PostContent, PublishGuard, PreparedFileReader, PhotoSender, AttemptRunner, PostPublisher and ConfirmedPostPublisher, with crash-recovery.test.ts.
6. Add the routes, the lock on text and order, and the wiring. src/main.ts calls UnknownPostChecker.recover.
   - src/posting/server/routes/post-routes.ts:69-84 and post-services.ts:13-24, and src/posting/server/index.ts
   - src/posting/wiring/posting-server-factory.ts:53-68, 80-87 and 89-98, with its test:52
   - src/posting/testUtils/fake-post-services.ts:28-45
   - src/main.ts:5, 23-36, 42, 44 and 49
7. Add the end of a group's page, the confirmation, the poll, the state in Groups, and the mark on photos that went out before.
   - src/posting/page-api/posts-api.ts:29-31, and src/posting/testUtils/a-posts-api.ts:23-34
   - src/posting/page/hooks/use-posts.ts:7-26, use-posts-view.ts:5-28 and use-group-photos.ts:14-25
   - src/posting/page/group-contents.ts:7-9, and src/posting/page/views/app.tsx:46-55
   - in src/posting/page/views/group-pages: group-page.tsx:9-31, group-editor.tsx:17-64, group-photos.tsx:12-44, photo-card.tsx:10-65, caption-box.tsx:12-31, saved-text-box.tsx:7-40, group-list.tsx:9-18 and tests/render-posts.tsx:23
8. Add the History and the empty Settings page to the bar, and lead a published group's page to its post.
   - src/posting/page/hooks/use-address.ts:3-21, views/page-bar.tsx:12-24 and views/app.tsx:28-56
9. Keep closed groups closed on the server, and sort the published photos: PublishedUploads and GroupRegrouper.
   - in src/posting/groups: loose-photo-reader.ts:11-25, grouping-checker.ts:13-61, group-changer.ts:16-57 and post-repository.ts, with their tests
   - src/posting/wiring/post-services-factory.ts:62 and 73-89
10. Add "Show published", and refuse a taken slug in the dialog.
    - in src/posting/page/views/ungrouped-pages: ungrouped-page.tsx:14-66, ungrouped-toolbar.tsx:7-30, loose-photos.tsx:8-32, loose-photo-cell.tsx:6-13 and group-dialog.tsx:12-57
    - src/posting/page/hooks/grouping/group-name-hint.ts:15-19, and src/posting/page/views/app.tsx:40-42
11. Change the docs, per [09-docs.md](09-docs.md). The project's sections go in a commit of their own.

A package's index.ts arrives in the commit that first imports it. fallow refuses a type that nothing uses, so PublishRequest waits for commit 6.

## Trying It In A Browser

After commit 8, and again after 10, try the page against two small Bun scripts outside the repo: the made-up Immich of [Groups and captions](../../2-groups-and-captions/2-design/3-tasks-and-docs.md), and a made-up Pixelfed with the routes aFakePixelfedServer answers. The [tasks](../../1-connecting-pixelfed/2-design/5-tasks.md) of Connecting Pixelfed say how to keep clear of the user's container.

- ServerAddress.parse (Posting) takes only https addresses, so write the account row, with an http server, straight into the trial's database. Seal its token with TokenCipher (Posting).
- After a publish, look in the trial's state/posting/prepared: only the files of groups are left.
- Compare each state with the [wireframes](wireframes/01-index.md). Press Escape in the confirmation, and Back once a group has moved to the History.
- Have the script make the post and hold back its answer. Stop the trial meanwhile, start it again, and count the posts the script holds. There must be one, and the History must show it.
- Do the same with the script making no post. Press "Check again" after ten minutes, publish again, and count one.
- After 10, group a published photo with a loose one. In the made-up Immich the published one has both tags, and the History does not change.

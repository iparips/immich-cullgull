---
created: 2026-12-29
updated: 2027-01-02
---

# Tasks and Docs

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 1568e17. Every class named here is Posting's and new, unless the [interfaces](interfaces/1-index.md) say it changes.

1. Add src/posting/pixelfed/posts.
2. Add the migration and src/posting/deliveries.
   - src/posting/store/posting-schema.ts:36-44 - the statements and MIGRATIONS
   - src/posting/store/tests/posting-schema.test.ts:49-50 and 71-72 - the tables and the version
3. Add PublishingLogger, LostPostFinder, PublishedRecorder and UnknownPostChecker, with aFakePixelfedServer. The gate refuses it before a test uses it.
4. Sort the posts into Groups and the History, with the view's new fields.
   - src/posting/posts-view/posts-view-reader.ts:13-89
   - src/posting/wire/models/posts-view.ts:5-38
   - src/posting/wiring/post-services-factory.ts:14-35
5. Add PostContent, PublishGuard, PreparedFileReader, AttemptRunner, PostPublisher and ConfirmedPostPublisher, with crash-recovery.test.ts.
6. Add the routes, the lock on text and order, the pictures of the History, and the wiring. src/main.ts calls UnknownPostChecker.recover.
   - src/posting/server/routes/post-routes.ts:61-76 and post-services.ts:8-16
   - src/posting/wiring/posting-server-factory.ts:39-55 and 67-77
   - src/main.ts:23-36, 42, 44 and 49
7. Add the end of a group's page, the confirmation, and the mark on photos that went out before.
   - src/posting/page/views/group-pages/group-page.tsx:20-51 and group-photos.tsx:21-25
8. Add the History and the empty Settings page to the bar.
   - src/posting/page/hooks/use-address.ts:3-18, views/page-bar.tsx:3-16 and views/app.tsx:25-41
9. Change the docs, per [9-docs.md](9-docs.md).

Once Ungrouped's code is on main, per [11-with-ungrouped.md](11-with-ungrouped.md):

10. Take in Ungrouped's code with a rebase. Put this migration after its own, and show titles in the confirmation and the History. Each earlier commit that clashes is settled as it is replayed.
11. Keep published groups closed on the server, and sort the published photos: PublishedUploads, OldTagFinder and GroupRegrouper.
    - src/posting/groups/loose-photo-reader.ts, grouping-checker.ts, group-changer.ts and post-repository.ts
12. Add "Show published", and close groups on the page.
    - src/posting/page/views/ungrouped-pages, and views/group-pages/group-editor.tsx
13. Change the docs for both, per [9-docs.md](9-docs.md#with-ungrouped). The project's sections go in a commit of their own.

A package's index.ts arrives in the commit that first imports it. fallow refuses a type that nothing uses, so PublishRequest waits for commit 6.

## The Migration's Number

Ungrouped takes the fourth, and merges first. Commits 1 to 9 can be built before that, on a branch where this migration stands fourth. Taking in Ungrouped's code then puts its migration before this one, so that this becomes the fifth. Delete any database a trial made before that. It has counted four migrations, so Ungrouped's would never run on it.

## Trying It In A Browser

After commit 8, and again after 12, try the page against two small Bun scripts outside the repo: the made-up Immich of [Groups and captions](../../2-groups-and-captions/2-design/3-tasks-and-docs.md), and a made-up Pixelfed with the routes aFakePixelfedServer answers. The [tasks](../../1-connecting-pixelfed/2-design/5-tasks.md) of Connecting Pixelfed say how to keep clear of the user's container.

- ServerAddress.parse (Posting) takes only https addresses, so write the account row, with an http server, straight into the trial's database. Seal its token with TokenCipher (Posting).
- After a publish, look in the trial's state/posting/prepared: only the files of groups are left.
- Compare each state with the [wireframes](wireframes/1-index.md). Press Escape in the confirmation, and Back once a group has moved to the History.
- Have the script make the post and hold back its answer. Stop the trial meanwhile, start it again, and count the posts the script holds. There must be one, and the History must show it.
- Do the same with the script making no post. Press "Check again" after ten minutes, publish again, and count one.
- After 12, group a published photo with a loose one. In the made-up Immich the published one has both tags, and the History does not change.

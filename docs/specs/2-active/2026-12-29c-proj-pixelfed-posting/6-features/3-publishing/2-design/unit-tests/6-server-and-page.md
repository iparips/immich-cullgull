---
created: 2026-12-29
updated: 2026-12-31
---

# Unit Tests: Server and Page

## PostsViewReader.read

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts. The existing cases pass a repository with no deliveries.

```text
post failed or unknown: is a group, with its state, reason and time to check again
post publishing: has the photos sent so far, and whether the post is being made
post published: is in the history and not in the groups, with the caption of the attempt that made it
two published: the newest is first
```

## PublishRoutes.routes and PostRoutes.routes

Test files: src/posting/server/routes/tests/publish-routes.test.ts and post-routes.test.ts

```text
POST publish
  answers 202 with the group publishing, before the attempt ends
  throws BadRequest when a photo has no key, or the caption is not text
POST check: returns the view after the look
PUT caption or alt text of a locked post: throws PostingRefusal, and saves nothing
```

## PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts. The existing cases read server from what it returns.

```text
database holds a publishing post, and no account
  shows it as unknown once UnknownPostChecker.recover has run
```

## PostsApi.publish and checkAgain

Test file: src/posting/page-api/tests/posts-api.test.ts

```text
publish: posts the caption, the alt texts and the keys
checkAgain: posts to the group's check route
```

## Page

Test files: src/posting/page/hooks/tests/use-publishing.test.ts and src/posting/page/views/tests/app-publishing.test.tsx

```text
usePublishing
  reads the view each second while a group is publishing, and stops when none is
  shows the server's reason when a publish is refused
App
  "Publish" is disabled while the group has a problem
  "Publish" opens a dialog naming the group, the account and the photos that go
  "Cancel": sends nothing
  "Publish now": sends the text on the screen, typed a moment ago included
  publishing: shows the progress, and the boxes are read-only
  failed: shows the error, and "Publish"
  unknown: shows the reason, the time in the browser's zone, and "Check again", with "Publish" disabled
  published: moves to the history, with its link
  photos tagged after publishing: says how many will not be posted
```

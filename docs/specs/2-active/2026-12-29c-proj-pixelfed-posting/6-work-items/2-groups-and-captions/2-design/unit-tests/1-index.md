---
created: 2026-12-29
updated: 2027-01-01
---

# Unit Tests

Every test runs in Vitest. None calls a real Immich or Pixelfed. Where a heading names one method, its test file is in the tests folder of that class's package.

- [2-immich.md](2-immich.md) - the shape of a tag, and finding the groups
- [3-groups.md](3-groups.md) - keeping the groups, the album and the limits
- [4-photos-and-rules.md](4-photos-and-rules.md) - the prepared file, and what stops a group from being published
- [5-server.md](5-server.md) - the second migration, what the page is sent, the routes and the wiring
- [6-page.md](6-page.md) - the pages, their hooks and how times are written

## Fakes

- Those of [Connecting Pixelfed](../../../1-connecting-pixelfed/2-design/unit-tests/1-index.md), with aFakeSender (Shared testUtils). The tests of GroupReader (Posting, new) put a real AssetSearcher over it, since aFakeSearcher fakes AssetSearcher.findPhotos alone.
- Every test but those of the page opens with `// @vitest-environment node`, which node:sqlite and sharp need.
- src/posting/testUtils/a-found-photo.ts, new: aFoundPhoto(fields) and aFoundGroup(fields).
- src/posting/testUtils/a-posts-view.ts, new: aPostsView(fields), aGroupView(fields) and aPhotoView(fields). aPostsView has limits null unless a test gives them.
- src/posting/testUtils/a-posts-api.ts: aPostsApi(view, postsView) gains its second parameter, and a mock of each new method. By default PostsApi.readPosts gives aPostsView() and PostsApi.listAlbums an empty list. The page then shows no bar and no groups, so the existing cases of app.test.tsx see the same buttons as today.
- aServerLimits in src/posting/testUtils/a-pixelfed-account.ts is exported, for the tests of limits.

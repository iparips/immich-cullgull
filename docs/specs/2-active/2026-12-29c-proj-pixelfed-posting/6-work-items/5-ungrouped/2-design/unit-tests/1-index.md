---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests

Every test runs in Vitest. None calls a real Immich or Pixelfed.

- [2-shared-and-rules.md](2-shared-and-rules.md) - tagging, the menu's target, and the slug
- [3-reading-the-album.md](3-reading-the-album.md) - reading the album, keeping it, and calling Immich for a group
- [4-changing-groups.md](4-changing-groups.md) - the four changes, and what they refuse
- [5-server.md](5-server.md) - the migration, what the page is sent, the routes and the wiring
- [6-page.md](6-page.md) - the page's hooks, the bar and the notice
- [7-ungrouped-page.md](7-ungrouped-page.md) - the grid, the menu, the dialog and the large view
- [8-group-pages.md](8-group-pages.md) - selecting and taking out, and where titles show

## Fakes

- aFakeSender (Shared testUtils) stands in for Immich. GroupReader (Posting) gets a real AlbumReader (Shared) over the same AssetSearcher (Shared).
- The fake search in group-reader.test.ts reads filter.tagIds of each request. The search of the whole album has none, so it then answers with every asset. Its two whole-answer assertions gain photos.
- The same file's test of four searches at a time still counts four, since the album is searched after the tags.
- aFakePostServices (Posting testUtils) gains mocks of GroupChanger (Posting, new), AlbumPhotoRepository.findPhoto (Posting, new) and ImageReader.readImage (Shared).
- aPostsApi (Posting testUtils) gains a mock of each new method. Each answers with the view it was given, post 12, no changed ID and no problem.
- aPostsView has no loose photo, and aGroupView no title, unless given. Each new required field goes into its builder, so existing tests stay as they are.
- aGroupingAnswer(fields), new, in src/posting/testUtils/a-posts-view.ts.
- stubGridLayout (Shared testUtils) lays out the grid. A scratch test drew PhotoGrid (Shared) and PhotoMenu (Shared) with it from a test in src/posting, and sent a form inside the menu.
- Tests of the server open with `// @vitest-environment node`.

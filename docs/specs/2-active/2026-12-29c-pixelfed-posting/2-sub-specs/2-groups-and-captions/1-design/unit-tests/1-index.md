---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests

Every test runs in Vitest. None calls a real Immich or Pixelfed. Where a heading names one method, its test file is in the tests folder of that class's package.

- [2-immich-and-groups.md](2-immich-and-groups.md) - finding the groups, and keeping them
- [3-photos-and-rules.md](3-photos-and-rules.md) - the prepared file, and what stops a group from being published
- [4-server-and-page.md](4-server-and-page.md) - the routes, the second migration and the page

## Fakes

- Those of sub-spec 1, with aFakeSender (Shared testUtils). The tests of GroupReader (Posting, new) put a real AssetSearcher over it, since aFakeSearcher fakes AssetSearcher.findPhotos alone.
- Every test but those of the page opens with `// @vitest-environment node`, which node:sqlite and sharp need.
- src/posting/testUtils/a-found-photo.ts, new: aFoundPhoto(fields) and aFoundGroup(fields).
- src/posting/testUtils/a-group-view.ts, new: aGroupView(fields).

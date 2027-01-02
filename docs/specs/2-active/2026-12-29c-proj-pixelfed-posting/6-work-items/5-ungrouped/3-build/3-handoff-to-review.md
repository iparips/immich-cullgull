---
created: 2027-01-02
updated: 2027-01-02
---

# Handoff to Review

Built 2 January 2027 from base commit 8e2d126. The gate `bun run build` passes: each of its steps ran from a script that overlaps the independent ones, with none left out. It has 2517 tests.

Departures from the design:

- GridScreen (Shared) keeps the focus clear of the toolbar, by a height the grid's style gives. The design had no such change, and the focus could stop under the toolbar. Added to [the interfaces](../2-design/interfaces/2-shared-and-rules.md#shared-the-grid).
- useUngroupedGrid (Posting, new) takes isBusy and undoFn in place of the whole Grouping (Posting, new). It sits in hooks/ungrouped, split into useLargePhoto, useNamedPhotos and UngroupedShortcuts (Posting, new). The interfaces are updated.
- Small classes and components the design does not name: LatestChange, GroupNameHint, LoosePhotos and useGroupShortcuts (Posting, new). src/posting/testUtils/group-stores.ts is new too.
- A group's page has Escape to clear the selection, and ? to list its keys.
- The page of a group that is not in the album always says that its text is kept, whatever took its last photo.
- The photo menu of the Posts page is as tall as what it offers, where culling's has a fixed height.
- Photos brought back by "Undo" are selected again, per [D14](../2-design/6-decisions.md).
- The user guide's line on the keys of the Posts page has a heading of its own, or it would read as part of "What Enter Opens".
- The fix to the large photo's width is a commit of its own, after commit 9.

Checked in Chrome against a made-up Immich of 300 photos, outside the repo, on a port of its own:

- Every view but the group page while reordering, against the wireframes
- Ten photos grouped from the middle of the grid: the page did not scroll
- The large view opened from the middle and moved ten photos on: the grid's focus was on the last one
- A failure after half the photos, one photo refused, a 403, and an album that could not be read again: each said what the design's table says
- "Undo", "Take out of the group", and the focus moving up, which stopped below the toolbar

Findings cleared:

- unused-class-member and coverage gate, TagChange.buildEmpty (src/shared/immich/models/tag-change.ts): moved to the commit of AlbumImporter, which uses it
- max-lines-per-function, group-reader.test.ts (src/posting/immich/tests): extracted findAssets
- max-depth, AlbumImporter.catchImmichError (src/posting/groups/album-importer.ts): a promise's catch in place of try and catch
- max-lines-per-function, posting-server-factory.test.ts (src/posting/wiring/tests): split the made-up Immich in two functions
- naming-convention, ungrouped-shortcuts.ts, use-large-photo.ts, use-ungrouped-grid.ts and use-grouping.test.ts (src/posting/page/hooks): destructured functions became fields of their object
- max-lines-per-function, useGrouping (src/posting/page/hooks/grouping/use-grouping.ts): split into useLatestChange and useWaiting
- max-lines-per-function, buildShortcuts (src/posting/page/hooks/ungrouped/use-ungrouped-grid.ts): dropped a local
- coverage gate, UngroupedToolbar (src/posting/page/views/ungrouped-pages/ungrouped-toolbar.tsx): a test now clicks "Group"
- unbound-method, GroupEditor (src/posting/page/views/group-pages/group-editor.tsx): calls selection.clear through its object

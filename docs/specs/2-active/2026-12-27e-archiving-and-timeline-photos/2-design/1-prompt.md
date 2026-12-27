---
created: 2026-12-27
updated: 2026-12-27
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/2-active/2026-12-27e-archiving-and-timeline-photos. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions starting with 1-index.md, 1-requirements/2-acceptance-criteria.md, then 1-requirements/3-review.md. All six decisions are settled: implement them, do not reopen them.

The change: Archive becomes a mark, as a cull is, and one button finishes a group by archiving and deleting what the marks say. The grid can archive selected photos at once, and one undo takes back the last action. The albums list, the timeline, the years and the order are built already, so leave them alone.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch album-culling-page. Repo conventions are in AGENTS.md. Drop any design-format.md section with no content here, Logging included, rather than inventing some.

Verify before trusting, all read on 2026-12-27:
- MarkRepository.setMark archives a photo at once, and MarkRepository.readMarks lets the archive win over a pick or a cull.
- ScopeFilter.build asks for timeline photos only in the timeline, not in an album. That is why an album's archived photos show today.
- RestTrasher.trash refuses without a pick. RestTrasher and PhotoTrasher know nothing of archiving.
- SessionTrasher.undoTrash restores from the trash only, and CullSession.trashedIds remembers only what a delete moved.
- Immich v4.0.1's published API has PATCH /api/assets, taking ids and visibility, answering 204 and needing asset.update. The code only ever changes one photo at a time, and nobody has tried the bulk call.
- cull-album.ts, cull-state.ts, session-trasher.ts and grid-actions.ts are near ESLint's limit of 120 lines.

The decision with teeth is D4, the table of what the button does. One press can now both archive and delete, and either half can fail. The design must say which goes first, what the user sees when the second fails, and how the server rechecks the marks before acting on either.

It must also say how undo puts back both halves with every mark, including a mark for archiving that archiving has removed.

Secondary: the README text. It names the old tag, says an album shows archived photos, and has to tell the user to rename the tag "cull" in Immich.

Plan the unit tests against src/server/tests/mark-repository.test.ts, src/server/tests/rest-trasher.test.ts, src/immich/tests/archive-repository.test.ts, src/culling/tests/group-rest.test.ts, src/page/session/tests/cull-session-factory.test.ts and src/page/views/side-by-side/tests/compare-view.test.tsx.

To check something, run bunx vitest run. Do not run bun run verify: it reformats files and rebuilds the page the user may have open.

This spec is built before 2026-12-27d-view-addresses, whose design touches the same screens. Do not edit that spec. List in this design what its builder will find changed.

The user's Immich is live and holds their real photo library. Read from it only. This repo is public, so write no library size, album name, photo, address or path from the user's setup.

If the spec is wrong, report it and fix the spec rather than designing around it.
```

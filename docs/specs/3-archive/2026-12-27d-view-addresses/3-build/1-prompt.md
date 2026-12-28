---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature.

```text
Build the spec in docs/specs/3-archive/2026-12-27d-view-addresses: an address for each view of the culling page, and groups kept in the browser.

Read first, in order: index.md, 1-requirements/1-requirements.md, 1-requirements/decisions/1-index.md, 2-design/2-design.md, 2-design/4-groups.md, 2-design/6-decisions.md, 2-design/5-tasks.md, 2-design/interfaces/1-index.md and 2-design/unit-tests/1-index.md.

Read before the step that needs it:
- Steps 1 to 3: interfaces/2-groups.md and 3-storing-groups.md, and unit-tests/2-groups.md, 3-group-actions.md and 4-storing-groups.md.
- Step 3: wireframes/1-index.md.
- Step 4: unit-tests/8-server.md.
- Step 5: 3-addresses.md, 8-leaving-a-view.md, interfaces/4-addresses.md, 5-views-and-server.md and 6-hooks.md, and unit-tests/5-addresses.md, 6-moving-between-views.md, 7-moving-between-groups.md and 9-filters.md.

Repo conventions are in AGENTS.md. Work on main, as the user asked: make no branch. Leave docs/specs/3-archive/2026-12-28h-crop-and-straighten alone, since it is other work, and stage only your own files.

Verify before trusting, all read at commit 432f307:
- The line numbers in 2-design/9-references.md, since other work goes on in this repo.
- The callers of CullSessionFactory.open and CullSessionRepository, listed in interfaces/3-storing-groups.md.
- SessionPhotoMover drops an archived photo from the session before CullSession.archivePhotos answers, which is why useMissingView shows the next one.

Check in a real browser, since the unit tests cannot: a reload and the back button in the built page at an address with several parts, and holding an arrow key down through more than 200 photos. The user's Immich holds their real library, so change nothing in it.

Load the sdd skill and run its Build workflow.
```

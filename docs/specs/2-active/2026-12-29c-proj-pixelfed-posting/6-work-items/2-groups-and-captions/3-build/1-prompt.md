---
created: 2026-12-29
updated: 2026-12-31
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the design.

```text
Do not build yet: the sub-spec's index.md lists what its design has to change first. If that list is still there, stop and say so.

Build the sub-spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/2-groups-and-captions. The Posts page shows each group of photos sharing a tag such as cullgull/2026-12/lisbon-trams as it will be sent, and saves its caption and alt text.

Read in order: docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/index.md, its 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md, then the sub-spec's index.md, 2-design/1-design.md, 2-photos-and-text.md, 3-tasks-and-docs.md and 4-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 7, read wireframes/1-index.md.

Repo conventions are in AGENTS.md. Work on the branch groups-and-captions, taken from pixelfed-posting. The repo is public, so write in no detail of a real setup.

D2 in 2-design/4-decisions.md sets the shape of the tags. Read it before GroupReader.

Verify before trusting:
- That sub-spec 1 is built, and that its classes have the signatures these files extend.
- AssetSearcher.findPhotos, at the lines 3-tasks-and-docs.md names.
- That sharp writes only the camera details, by the test with a tagged picture.

After commit 7, open the page against a made-up Immich, as 3-tasks-and-docs.md describes, and compare it with the wireframes. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich or Pixelfed.

Load the sdd skill and run its Build workflow.
```

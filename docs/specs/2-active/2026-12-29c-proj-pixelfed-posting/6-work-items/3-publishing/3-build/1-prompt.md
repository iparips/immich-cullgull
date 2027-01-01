---
created: 2026-12-29
updated: 2026-12-31
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the design.

```text
Do not build yet: the sub-spec's index.md lists what its design has to change first. If that list is still there, stop and say so.

Build the sub-spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing. "Publish" sends a group to Pixelfed as one post, and never as two.

Read in order: docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/index.md, its 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md, then the sub-spec's index.md, 2-design/2-double-posts.md, 1-design.md, 3-tasks-and-docs.md and 4-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 7, read wireframes/1-index.md.

Repo conventions are in AGENTS.md. Work on the branch publishing, taken from pixelfed-posting. The repo is public, so write in no detail of a real setup.

Verify before trusting:
- That sub-specs 1 and 2 are built, and that their classes have the signatures these files extend.
- That every save commits before the next request leaves, by the tests in 4-publishing.md.
- The upsert of DeliveryRepository.begin, in Bun as well as in Node.

After commit 7, stop and restart the page while a made-up Pixelfed holds back its answer, as 3-tasks-and-docs.md describes, and count the posts it holds. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

bun run build reformats src and rebuilds dist. Say so before the first run. Leave the user's running containers alone, and call no real Immich or Pixelfed.

Load the sdd skill and run its Build workflow.
```

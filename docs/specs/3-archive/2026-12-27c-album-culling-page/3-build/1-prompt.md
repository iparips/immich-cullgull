---
created: 2026-12-27
updated: 2026-12-27
---

# Build Prompt

Starts a fresh session that builds the album culling page. Open it from the immich-keepers repo, which must hold this spec. Paste the block, or pass this file to new-agent-tab.

```text
Build the spec in docs/specs/3-archive/2026-12-27c-album-culling-page: a local page for culling an Immich album, and its server. This repo, immich-keepers, is where all of it goes.

Read up front: index.md, 1-requirements/1-requirements.md, everything in 1-requirements/decisions, then in 2-design: 2-design.md, 5-tasks.md, 6-decisions.md and interfaces/1-index.md. Read 3-server-and-immich.md before step 2 and 4-loading-and-zoom.md before step 5. Read each package's interfaces and unit-tests files just before its step.

AGENTS.md holds only where specs live until step 1 adds the conventions in 5-tasks.md. For setup, copy the obsidian-tyto repo beside this one, and leave it unchanged.

The user's Immich is live and holds their real photo library. Until the user says otherwise, only read from it: do not tag, trash or edit any photo or album, and do not restart its containers. Ask the user to create .env, since you may not write it.

Verify before trusting, all read on 2026-12-27:
- Immich still runs v4.0.1. If not, check the calls in 3-server-and-immich.md against its source.
- The versions of the packages in 5-tasks.md still install together and pass the gate.
- One search per album, 8 at a time, finishes in a few seconds. This was never timed.

What the tests cannot judge: open a group of about 60 photos in Chrome and zoom. Say whether it moves smoothly, how long it takes to sharpen, and how much memory the tab holds. The design's numbers came from made-up photos.

Any browser you launch from a script needs --use-mock-keychain, or macOS asks the user for their keychain password.

This repo is meant to be public. Commit no album name, exact library count, real photo or path from the user's setup, in the handover notes too.

Load the sdd skill and run its Build workflow.

Permissions: ask before pushing anything to GitHub.
```

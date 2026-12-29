---
created: 2026-12-29
updated: 2026-12-29
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/2-active/2026-12-29b-docker-container. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then 1-requirements.md, 2-decisions.md, 3-acceptance-criteria.md and 4-review.md in 1-requirements. D1 and D2 are settled: implement them, do not reopen them.

The change: Docker Compose runs Cullgull in the background, restarts it with Docker, and also serves it at http://cullgull.localhost. bun start keeps working as it does today.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch docker-container. Repo conventions are in AGENTS.md. The repo is public, so write in no detail of a real setup. Drop any design-format.md section with no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-29:
- src/main.ts listens on 127.0.0.1, and finds dist and state through its own location.
- RequestGuard takes one port, and allows localhost and 127.0.0.1 on it. It requires the Origin to match the Host for every method but GET.
- ServerConfig reads every setting, and exits through src/main.ts when one is missing.
- The Checked Facts in 1-requirements.md came from trials on a Mac with oven/bun:1.3.13.

The decision with teeth is D1. The same .env must work under bun start and in the container, so the design must say where localhost becomes host.docker.internal, and how the server knows it is in a container. The listening address and the new name in RequestGuard hang off the same answer. Under bun start, all three must stay as they are.

Also settle: what the image leaves out, .env and state first; how the container stops promptly; and whether bun.lock installs unchanged for both Mac and Linux.

Secondary: the README and docs/user/8-settings-and-saved-data.md.

Plan the unit tests against src/culling/server/tests/request-guard.test.ts and the ServerConfig tests beside it. Nothing in the suite may need Docker.

To check something, run bunx vitest run. Do not run bun run build or verify in the repo: they reformat files and rebuild the page the user may have open. Try Docker only in a copy outside the repo, with names and ports of its own, and remove what you make. Leave the user's running containers alone.

If the spec is wrong, report it and fix the spec rather than designing around it.
```

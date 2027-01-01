---
created: 2026-12-29
updated: 2026-12-29
---

# Design Prompt

Paste the block into a fresh session at the repo root to write the design.

```text
Write the design for the spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting. This is design only: write no production code and change nothing outside the spec folder.

Read in order: index.md, then every file in 1-requirements by number. D1 is settled: implement it, do not reopen it.

The change: a Posts page at http://posts.cullgull.localhost shows each group of photos tagged under post/ in one Immich album. The user types a caption and publishes the group to Pixelfed. It is the first code in src/posting.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Stay on the branch pixelfed-posting. Repo conventions are in AGENTS.md. The repo is public, so write in no detail of a real setup. Draw the Posts page as wireframes, per the skill. If the work is too large for one build, split it into sub-specs, each leaving a working tool.

Verify before trusting, all read on 2026-12-29:
- 4-pixelfed-facts.md, against Pixelfed's source at the two versions it names.
- src/main.ts starts one server on port 2285, and compose.yaml sends the computer's ports 80 and 2285 to it.
- RequestGuard is in src/culling, and fallow refuses an import of it from src/posting.
- Immich v4.0.1 answers size=preview for every photo with only asset.view, and makes it at least 1440 pixels on the short side.
- Vitest runs under Node, so a test cannot import bun:sqlite.

The decision with teeth is protection against double posts. The design must say what is saved before and after each request to Pixelfed, and what each saved state means after a crash at that point. The Idempotency-Key lasts an hour and unused uploads two, so neither can be the only guard.

Also settle: how one port serves two names while the two pages stay apart; where the database, the encryption key and the prepared photos live; and what src/shared gains, moving only what both sides use.

Secondary: the user guide page and README changes.

Plan the unit tests beside the new classes, with fakes like src/shared/testUtils/fake-immich.ts. No test may call a real Pixelfed or Immich, and neither may the design session.

To check something, run bunx vitest run. Do not run bun run build or verify in the repo: they reformat files. Try Docker only in a copy outside the repo, with names and ports of its own, and remove what you make. Leave the user's running containers alone.

If the spec is wrong, report it and fix the spec rather than designing around it.
```

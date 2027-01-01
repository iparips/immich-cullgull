---
created: 2027-01-02
updated: 2027-01-02
---

# Design Prompt

Paste the block into a fresh session at the root of a worktree on the branch ungrouped.

```text
Review the requirements, then write the design, of the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/5-ungrouped. Write no production code, and change nothing under src.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, everything in 2-requirements but the reviews, 3-wireframes/1-index.md, everything in 4-architecture but its review, and 5-delivery-plan/1-delivery-plan.md. Then the work item's index.md and 1-requirements, "For Ungrouped" in 6-work-items/8-shared-grid/1-design/2-design.md, and 6-work-items/2-groups-and-captions/2-design. The user has agreed to the project's sections and settled D9 and D11, so the work item follows them.

Ungrouped is a page showing the album's photos that are in no group. The user selects several and names a group, which tags them in Immich. A group's page also gets "Take out of the group".

Load the sdd skill. First run its Review Requirements, which these never had. Once they are ready, run its Write Design workflow.

The requirements and design are kept on main. Commit them on ungrouped, and land them after each review and each answer from the user, before you stop or hand over: run git rebase main here, then git merge --ff-only ungrouped in the main checkout, the first that git worktree list names. Where the other session edited the same lines, keep both. Where the merge is refused, rebase and try again. If the main checkout has changes in its way or is not on main, stop and tell the user. Do not push main. Land nothing once the build starts: its code and notes stay on ungrouped until the user merges them. Say so in 3-build/1-prompt.md.

Verify before trusting, as read on 2 January 2027:
- That Shared grid and Groups and captions are built, and what src/shared/photo-grid and src/posting/groups export. The code wins over their designs: reordering a group's photos came after them.
- That the database is at migration 3, so that this one is the fourth.
- How Immich creates a tag and puts it on photos or takes it off, and which permissions of a key each needs.

What shapes the design most: this is posting's first change to the user's Immich library. Say what happens when tagging stops half-way, and how "Undo" takes off only what was put on. Keep the tag pattern in src/posting/rules, since Settings changes it later.

Another session designs publishing in its own worktree. This merges first. Publishing then builds what depends on a group being published, "Show published" included. Leave those rules room, and design none of them.

Plan the tests against those in src/posting, its testUtils and src/shared/photo-grid.

The repo is public, so write in no detail of a real setup. Call no real Immich, Mistral or Pixelfed, and leave the user's running containers alone. Do not run bun run build, which reformats src: run single tests with bunx vitest instead.

Where the spec is wrong, fix it and say so, rather than design around it. Commit a change to one of the project's sections on its own, and tell the user.
```

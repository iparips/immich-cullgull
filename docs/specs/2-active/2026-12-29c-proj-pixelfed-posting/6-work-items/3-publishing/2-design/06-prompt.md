---
created: 2027-01-02
updated: 2027-01-02
---

# Design Prompt

Paste the block into a fresh session at the root of a worktree on the branch publishing. The design was written on 29 December 2026, and this brings it up to date.

```text
Review the requirements, then revise the design, of the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing. Write no production code, and change nothing under src.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, everything in 2-requirements but the reviews, 3-wireframes/01-index.md, everything in 4-architecture but its review, and 5-delivery-plan/1-delivery-plan.md. Then the work item's index.md, 1-requirements and 2-design, 6-work-items/2-groups-and-captions/2-design, and 6-work-items/5-ungrouped/1-requirements. The user has agreed to the project's sections, so the work item follows them.

"Publish now" on a group's page sends the group to Pixelfed as one post, and never as two. A History page keeps the result.

Load the sdd skill. First run its Review Requirements, which these never had. Once they are ready, run its Write Design workflow to revise the design that is there, rather than start again. The list in index.md says what has changed since it was written. Take the list out once each point is in the design, and rewrite 3-build/1-prompt.md, which tells a builder to stop while the list is there.

The requirements and design are kept on main. Commit them on publishing, and land them after each review and each answer from the user, before you stop or hand over: run git rebase main here, then git merge --ff-only publishing in the main checkout, the first that git worktree list names. Where the other session edited the same lines, keep both. Where the merge is refused, rebase and try again. If the main checkout has changes in its way or is not on main, stop and tell the user. Do not push main. Land nothing once the build starts: its code and notes stay on publishing until the user merges them. Say so in 3-build/1-prompt.md.

Verify before trusting, as read on 2 January 2027:
- That Connecting Pixelfed and Groups and captions are built, and that their classes have the signatures this design extends. The code wins over their designs: reordering a group's photos came after them.
- That the database is at migration 3. Ungrouped takes the fourth, so this one is the fifth.

What shapes the design most: 2-design/02-double-posts.md. A lost answer must never lead to a second post, and the schedule will later publish with no page open.

Another session designs ungrouped in its own worktree, and merges first. This work item then takes in its code and builds what needs both, as the delivery plan's "The Second To Merge Joins The Two" lists. Design that part last, from Ungrouped's design once it is on main. If it is not there yet, design the rest, then tell the user you are waiting, rather than guess. In the build prompt, put that part in the last commits, and have the builder stop before them until Ungrouped's code is on main.

Plan the tests against those in src/posting and its testUtils.

The repo is public, so write in no detail of a real setup. Call no real Immich, Mistral or Pixelfed, and leave the user's running containers alone. Do not run bun run build, which reformats src: run single tests with bunx vitest instead.

Where the spec is wrong, fix it and say so, rather than design around it. Commit a change to one of the project's sections on its own, and tell the user.
```

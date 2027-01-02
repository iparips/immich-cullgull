---
created: 2027-01-02
updated: 2027-01-02
---

# Design Prompt

Paste the block into a fresh session at the root of a worktree on the branch queue-and-schedule.

```text
Review the requirements, then write the design, of the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/6-queue-and-schedule. Write no production code, and change nothing under src.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, everything in 2-requirements but the reviews, 3-wireframes/1-index.md, everything in 4-architecture but its review, and 5-delivery-plan/1-delivery-plan.md. Then the work item's index.md and 1-requirements, the other work item's requirements in 6-work-items/7-suggested-text-and-inbox, and 6-work-items/3-publishing/2-design. The user has agreed to the project's sections, so the work item follows them.

"Approve for publication" puts a group in the Queue, and one group goes out at each posting time, with no page open.

Load the sdd skill. The requirements were drafted before the features they build on were built, and never reviewed. First run its Write Requirements workflow on the files that are there: bring them up to its format, compare them with the code and the wireframes, and write what only the user can settle into a decisions file. Once its Review Requirements says ready, go straight on to its Write Design workflow in this session, and skip the design handover.

The requirements and design are kept on main. Commit them on queue-and-schedule, and land them after each review and each answer from the user, before you stop or hand over: run git rebase main here, then git merge --ff-only queue-and-schedule in the main checkout, the first that git worktree list names. Where the other session edited the same lines, keep both. Where the merge is refused, rebase and try again. If the main checkout has changes in its way or is not on main, stop and tell the user. Do not push main. Land nothing once the build starts: its code and notes stay on queue-and-schedule until the user merges them. Say so in the build prompt. The build runs in this same worktree.

Verify before trusting, as read on 2 January 2027:
- That Ungrouped and Publishing are built and on main. The project's index.md may still say otherwise. The code wins over their designs.
- That the database is at migration 5, in src/posting/store/posting-schema.ts. Suggested text and Inbox takes the sixth, so this one is the seventh.
- That PublishGuard.check (Posting) takes null for confirmed when nobody is at the page, and that PostPublisher (Posting) can be called that way.
- That a retry after a failure is safe only when nothing was posted, by what 3-publishing/2-design/02-double-posts.md says of each state.

What shapes the design most: a posting time must send one group, once. That has to hold through a restart just before, during or after it, a computer asleep, a clock change, an automatic retry, and "Publish now" pressed at the same moment. Read 3-publishing/2-design/02-double-posts.md before designing any of it.

Another session designs suggested-text-and-inbox in its own worktree, and merges first. This work item then takes in its code and builds what needs both, as the delivery plan's "The Second To Merge Joins The Two" lists. Design that part last, from the other design once it is on main. If it is not there yet, design the rest, then tell the user you are waiting, rather than guess. In the build prompt, put that part in the last commits, and have the builder stop before them until the other work item's code is on main.

Plan the tests against those in src/posting and its testUtils.

The repo is public, so write in no detail of a real setup. Call no real Immich, Mistral or Pixelfed, and leave the user's running containers alone. Do not run bun run build, which reformats src: run single tests with bunx vitest instead.

Where the spec is wrong, fix it and say so, rather than design around it. Commit a change to one of the project's sections on its own, and tell the user.
```

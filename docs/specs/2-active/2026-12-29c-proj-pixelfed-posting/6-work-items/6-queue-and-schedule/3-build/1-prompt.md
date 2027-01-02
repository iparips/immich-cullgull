---
created: 2027-01-02
updated: 2027-01-02
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree on the branch queue-and-schedule.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/6-queue-and-schedule. "Approve for publication" puts a group in the Queue, and one group goes out at each posting time, with no page open.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, 2-requirements/1-requirements.md and 6-work-items/3-publishing/2-design/02-double-posts.md. Then the work item's index.md, everything in 1-requirements but the review, and in 2-design: 02-design.md, 03-one-group-per-time.md, 04-queue.md, 06-tasks.md and 08-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 8, read 05-pages.md and wireframes/01-index.md, before commit 11, 07-docs.md, and before commit 12, 09-joining.md.

Work on the branch queue-and-schedule, in this worktree. From here on land nothing on main: the code and your notes stay on the branch until the user merges them. Do not push main.

Stop after commit 11. Commits 12 to 15 join this to Suggested text and Inbox, and need its code on main. A design there is not enough: check that src/posting/suggestions is on main. If it is not, tell the user you are waiting, and do not hand over to the review. Go on when the user says it is merged.

Verify before trusting:
- That the classes in src/posting still have the signatures the interfaces extend, and that the database is at migration 5. This one is the sixth until commit 12 makes it the seventh, so never run the branch on a real database before that.
- That nothing is awaited in TurnTrier between opening the session and DeliveryRepository.begin.
- That rule 5 and the locked groups in 03-one-group-per-time.md hold. They were added after the trial of the rules, so let 08-crashes.md's random run cover them.

After commits 10 and 14, try the page as 06-tasks.md describes, and count the posts the made-up Pixelfed holds. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

The repo is public, so write in no detail of a real setup. bun run build reformats src and rebuilds dist: say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed.

Load the sdd skill and run its Build workflow.
```

---
created: 2027-01-02
updated: 2027-01-02
---

# Build Prompt

Paste the block into a fresh session at the root of the worktree on the branch suggested-text-and-inbox.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/7-suggested-text-and-inbox. Mistral writes a caption, hashtags and alt text for each group, and the user reviews them. An Inbox page lists everything that needs the user.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md. Then the work item's index.md, everything in 1-requirements but the review, and in 2-design: 2-design.md, 3-keeping-text.md, 4-asking-mistral.md, 7-tasks.md and 8-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 5, read 5-pages.md and wireframes/1-index.md, and before commit 8, 6-docs.md. Before commit 4, read 6-work-items/3-publishing/2-design/02-double-posts.md too.

Work on the branch suggested-text-and-inbox, in this worktree. From here on land nothing on main: the code and your notes stay on the branch until the user merges them. Do not push main. Another session works on queue-and-schedule in its own worktree and merges second, so leave out what joins the two.

Verify before trusting:
- That the classes in src/posting still have the signatures the interfaces extend, and that the database is at migration 5. The line numbers were read at commit 0518fb6.
- That the fixes the design's review led to hold together, since nobody reviewed them again: unsaved text on the page in 5-pages.md, and "Try again" in 4-asking-mistral.md.
- That no await stands between DraftPlan.isAwaiting and TextRepository.saveSuggested, nor between the confirmed texts' save and TextRepository.endReview.

After commits 5 and 7, try the page as 7-tasks.md describes, and read what the made-up Mistral was sent. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

The repo is public, so write in no detail of a real setup. bun run build reformats src and rebuilds dist: say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed.

Load the sdd skill and run its Build workflow.
```

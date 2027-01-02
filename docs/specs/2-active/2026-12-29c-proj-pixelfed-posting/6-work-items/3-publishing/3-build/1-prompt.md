---
created: 2026-12-29
updated: 2027-01-02
---

# Build Prompt

Paste the block into a fresh session at the root of a worktree on the branch publishing.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing. "Publish now" sends a group to Pixelfed as one post, and never as two. A History page keeps the result.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md. Then the work item's index.md, 1-requirements/1-requirements.md, and in 2-design: 02-double-posts.md, 01-design.md, 08-groups-and-history.md, 11-with-ungrouped.md, 03-tasks-and-docs.md and 04-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 7, read 07-pages.md and wireframes/01-index.md, and before commit 11, 09-docs.md.

Work on the branch publishing. From here on land nothing on main: the code and your notes stay on publishing until the user merges them. Do not push main.

Ungrouped is built and on origin/main, and this branch starts from it.

Verify before trusting:
- That the classes in src/posting still have the signatures these files extend, and that the database is at migration 4. The line numbers were read at commit f5365b1.
- That every save commits before the next request leaves, by the tests in 08-attempts-and-crashes.md.
- The upsert of DeliveryRepository.begin, in Bun as well as in Node.

After commits 8 and 10, try the page as 03-tasks-and-docs.md describes, and count the posts the made-up Pixelfed holds. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

The repo is public, so write in no detail of a real setup. bun run build reformats src and rebuilds dist: say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed.

Load the sdd skill and run its Build workflow.
```

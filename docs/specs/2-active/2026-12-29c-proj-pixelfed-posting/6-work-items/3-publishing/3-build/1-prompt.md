---
created: 2026-12-29
updated: 2027-01-02
---

# Build Prompt

Paste the block into a fresh session at the root of a worktree on the branch publishing.

```text
Build the work item in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing. "Publish now" sends a group to Pixelfed as one post, and never as two. A History page keeps the result.

Read in order: AGENTS.md, then in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting: index.md, 2-requirements/1-requirements.md and 4-architecture/2-pixelfed-facts.md. Then the work item's index.md, 1-requirements/1-requirements.md, and in 2-design: 2-double-posts.md, 1-design.md, 8-groups-and-history.md, 3-tasks-and-docs.md and 4-decisions.md. Before each commit, read the files in interfaces and unit-tests that cover it. Before commit 7, read 7-pages.md and wireframes/1-index.md, and before commit 9, 9-docs.md.

Work on the branch publishing. The requirements and design are on main. From here on land nothing there: the code and your notes stay on publishing until the user merges them. Do not push main.

Ungrouped merges first. Commits 1 to 9 do not need it. Commits 10 to 13 do: stop before them until Ungrouped's code is on main. If it is not there, tell the user you are waiting. Then read 2-design/11-with-ungrouped.md, interfaces/8-with-ungrouped.md and unit-tests/10-with-ungrouped.md, and run git rebase main.

Verify before trusting:
- That the classes in src/posting still have the signatures these files extend, before commit 1 and again before commit 10. Ungrouped's code wins over its design.
- That every save commits before the next request leaves, by the tests in 8-attempts-and-crashes.md.
- The upsert of DeliveryRepository.begin, in Bun as well as in Node.

After commits 8 and 12, try the page as 3-tasks-and-docs.md describes, and count the posts the made-up Pixelfed holds. The checks in 1-requirements/2-acceptance-criteria.md belong to the user.

The repo is public, so write in no detail of a real setup. bun run build reformats src and rebuilds dist: say so before the first run. Leave the user's running containers alone, and call no real Immich, Mistral or Pixelfed.

Load the sdd skill and run its Build workflow.
```

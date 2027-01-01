---
created: 2027-01-01
updated: 2027-01-01
---

# Build Review Prompt

Paste the block into a fresh session at the root of the worktree on the branch shared-grid, once the build hands over.

```text
Review the build of the spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/8-shared-grid. You did not write this code: read it cold, against the spec.

Load the sdd skill and run its Review Build workflow. The build reviewer the skill resolves owns the checks; Review Build owns verifying, fixing and recording what they find.

You may write review.md and review-test-coverage.md in 2-build, each with the next free number, the Build row and file links in index.md, and the code fixes for findings you judge real. You may also write a parked finding's decision in 1-design/6-decisions.md. Leave the handoff-to-review file in 2-build as the builder wrote it, and every other file as you found it.
```

---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Prompt

Paste the block into a fresh session at the root of the build's worktree to review the build.

```text
Review the build of the spec in docs/specs/3-archive/2026-12-28h-crop-and-straighten. You did not write this code: read it cold, against the spec.

Load the sdd skill and run its Review Build workflow. The build reviewer the skill resolves owns the checks; Review Build owns verifying, fixing and recording what they find.

You may write 3-build/review.md, 3-build/review-test-coverage.md, the Build row and file links in index.md, and the code fixes for findings you judge real. You may also write a parked finding's decision in the build spec's decisions file. Leave 3-build/handoff-to-review.md as the builder wrote it, and every other file as you found it.

The build has an open PR. Push the branch once you have committed, so that the PR holds your fixes. Never push main or merge.
```

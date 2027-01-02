---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review Prompt

Paste the block into a fresh session at the repo root once the build is done.

```text
Review the build of the spec in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/7-suggested-text-and-inbox. You did not write this code: read it cold, against the spec.

Load the sdd skill and run its Review Build workflow. The build reviewer the skill resolves owns the checks; Review Build owns verifying, fixing and recording what they find.

You may write 3-build/review.md, 3-build/review-test-coverage.md, the Build row and file links in index.md, and the code fixes for findings you judge real. You may also write a parked finding's decision in the build spec's decisions file. Leave 3-build/handoff-to-review.md as the builder wrote it, and every other file as you found it.
```

---
created: 2026-12-29
updated: 2026-12-29
---

# Connect a Pixelfed account on the Posts page

## Status

Active.

| Stage  | Reviewed   | Findings                              |
|--------|------------|---------------------------------------|
| Design | 2026-12-29 | 14: 14 fixed                          |
| Build  | 2026-12-29 | 6: 5 fixed, 1 rejected                |

The Posts page opens at its own address and connects one Pixelfed account. It leaves a page that shows the account and when its access expires. Part of [posting to Pixelfed by hand](../../index.md), whose requirements it follows.

- [1-prompt.md](1-design/1-prompt.md) - started the design session for all three sub-specs; spent
- [2-design.md](1-design/2-design.md) - one port with two names, where things are kept, and what shared gains
- [3-sign-in.md](1-design/3-sign-in.md) - the sign-in, step by step, and what each failure says
- [interfaces/1-index.md](1-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/1-index.md](1-design/unit-tests/1-index.md) - the test plan
- [wireframes/1-index.md](1-design/wireframes/1-index.md) - the page before connecting, and in each state of the account
- [4-container-and-docs.md](1-design/4-container-and-docs.md) - the key file, the build files and the text of the docs
- [5-tasks.md](1-design/5-tasks.md) - the commits, and how to try the container safely
- [6-decisions.md](1-design/6-decisions.md) - one settled decision, on an app held for review, and three assumptions
- [7-review.md](1-design/7-review.md) - what the design review found and how each finding was settled
- [1-prompt.md](2-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](2-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](2-build/3-handoff-to-review.md) - the build's departures from the design, and the findings it cleared
- [4-review.md](2-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](2-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps

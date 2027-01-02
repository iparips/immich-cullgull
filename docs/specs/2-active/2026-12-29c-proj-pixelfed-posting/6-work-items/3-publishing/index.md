---
created: 2026-12-29
updated: 2027-01-02
---

# Publish a group to Pixelfed, once

## Status

Active.

| Stage        | Reviewed   | Findings                     |
|--------------|------------|------------------------------|
| Requirements | 2027-01-02 | 12: 12 fixed                 |
| Design       | 2027-01-02 | 40 in three rounds: 40 fixed |
| Build        | 2027-01-02 | 3: 2 fixed, 1 rejected       |

"Publish now" sends a group to Pixelfed and never makes a second post of it. The history keeps the result. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - one settled decision, on how long copies of photos are kept, and two assumptions
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [01-design.md](2-design/01-design.md) - from the button to the post, and what changes
- [02-double-posts.md](2-design/02-double-posts.md) - what is saved around each request, and what each state means after a crash
- [03-tasks-and-docs.md](2-design/03-tasks-and-docs.md) - the commits, and how to try the page
- [04-decisions.md](2-design/04-decisions.md) - three assumptions
- [05-review.md](2-design/05-review.md) - what the first design review found and how each finding was settled
- [10-second-review.md](2-design/10-second-review.md) - what the review after the revision found
- [12-third-review.md](2-design/12-third-review.md) - what the review found once Ungrouped was joined in
- [06-prompt.md](2-design/06-prompt.md) - started the session that revised the design. Spent
- [07-pages.md](2-design/07-pages.md) - what each page shows and says
- [08-groups-and-history.md](2-design/08-groups-and-history.md) - which posts are groups, and what the History keeps
- [09-docs.md](2-design/09-docs.md) - the text of the docs
- [11-with-ungrouped.md](2-design/11-with-ungrouped.md) - "Show published", and what a published group refuses
- [interfaces/1-index.md](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/01-index.md](2-design/unit-tests/01-index.md) - the test plan
- [wireframes/01-index.md](2-design/wireframes/01-index.md) - each state of a group's page, Groups, the History, Settings and "Show published"
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build changed from the design, and what was checked
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps

---
created: 2026-12-29
updated: 2027-01-02
---

# Publish a group to Pixelfed, once

## Status

Active.

| Stage        | Reviewed   | Findings                                                      |
|--------------|------------|---------------------------------------------------------------|
| Requirements | 2027-01-02 | 12: 12 fixed                                                  |
| Design       | 2027-01-02 | 29 in two rounds: 29 fixed. Commits 10 to 13 are not reviewed |
| Build        | no         |                                                               |

The last four commits need [Ungrouped's](../5-ungrouped/index.md) code, so the build stops before them until that is on main.

"Publish now" sends a group to Pixelfed and never makes a second post of it. The history keeps the result. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - one settled decision, on how long copies of photos are kept, and two assumptions
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - from the button to the post, and what changes
- [2-double-posts.md](2-design/2-double-posts.md) - what is saved around each request, and what each state means after a crash
- [3-tasks-and-docs.md](2-design/3-tasks-and-docs.md) - the commits, and how to try the page
- [4-decisions.md](2-design/4-decisions.md) - four assumptions
- [5-review.md](2-design/5-review.md) - what the first design review found and how each finding was settled
- [10-second-review.md](2-design/10-second-review.md) - what the review after the revision found
- [6-prompt.md](2-design/6-prompt.md) - started the session that revised the design. Spent
- [7-pages.md](2-design/7-pages.md) - what each page shows and says
- [8-groups-and-history.md](2-design/8-groups-and-history.md) - which posts are groups, and what the History keeps
- [9-docs.md](2-design/9-docs.md) - the text of the docs
- [11-with-ungrouped.md](2-design/11-with-ungrouped.md) - "Show published", and what a published group refuses
- [interfaces/1-index.md](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the test plan
- [wireframes/1-index.md](2-design/wireframes/1-index.md) - each state of a group's page, Groups, the History, Settings and "Show published"
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session

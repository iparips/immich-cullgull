---
created: 2026-12-29
updated: 2027-01-02
---

# Publish a group to Pixelfed, once

## Status

Active. The design has to be revised, as below.

| Stage        | Reviewed   | Findings                    |
|--------------|------------|-----------------------------|
| Requirements | 2027-01-02 | 12: 12 fixed                |
| Design       | 2026-12-29 | 15: 15 fixed                |
| Build        | no         |                             |

The requirements changed on 2026-12-31, after this design was written and reviewed. It has to be revised before it is built:

- "Publish" is now "Publish now". Pressing it approves the text, so there is no separate approval.
- The schedule publishes too, so sending a group must not depend on the page or its confirmation.
- The History is a page of its own.
- A photo published before is marked, with links to its earlier posts, and a published group no longer counts as a second group. So the design has to find earlier posts by photo.
- It merges after [Ungrouped](../5-ungrouped/index.md), per the [delivery plan](../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two). It builds what needs both, and its migration takes the number after Ungrouped's, no longer 3, which [reordering](../2-groups-and-captions/1-requirements/1-requirements.md#choosing-the-photos) took.
- It adds an empty Settings page last, so that [Suggested text](../7-suggested-text-and-inbox/index.md) and [the Queue](../6-queue-and-schedule/index.md) can be built at the same time.
- Every time names its zone and shows in the browser's until one is saved, per [Dates and times](../../2-requirements/1-requirements.md#dates-and-times). The design shows it in the browser's zone, unnamed.

"Publish now" sends a group to Pixelfed and never makes a second post of it. The history keeps the result. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - two assumptions
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - from the button to the post, and what the page shows
- [2-double-posts.md](2-design/2-double-posts.md) - what is saved around each request, and what each state means after a crash
- [interfaces/1-index.md](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the test plan
- [wireframes/1-index.md](2-design/wireframes/1-index.md) - confirming, publishing, unknown, failed and the history
- [3-tasks-and-docs.md](2-design/3-tasks-and-docs.md) - the commits and the text of the docs
- [4-decisions.md](2-design/4-decisions.md) - three assumptions
- [5-review.md](2-design/5-review.md) - what the design review found and how each finding was settled
- [6-prompt.md](2-design/6-prompt.md) - starts the session that reviews the requirements and revises the design
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session

---
created: 2026-12-29
updated: 2027-01-01
---

# Show tagged groups with captions, as they will be sent

## Status

Active.

| Stage        | Reviewed   | Findings     |
|--------------|------------|--------------|
| Requirements | 2027-01-01 | 12: 12 fixed |
| Design       | 2027-01-01 | 24: 24 fixed |
| Build        | 2027-01-01 | 6: 6 fixed   |

The Posts page shows each tagged group of one album, with every photo as it will be sent, and saves the caption and alt text. It leaves pictures and text ready to post by hand. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three assumptions, and no open decision
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - how groups are found and kept
- [2-photos-and-text.md](2-design/2-photos-and-text.md) - the prepared file, saving text, and what stops a group
- [7-pages.md](2-design/7-pages.md) - what each page shows, where later features add to it, and how times are written
- [interfaces/1-index.md](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the test plan
- [wireframes/1-index.md](2-design/wireframes/1-index.md) - Groups before and after an album is chosen, a group, and one with problems
- [3-tasks-and-docs.md](2-design/3-tasks-and-docs.md) - the commits and the text of the docs
- [4-decisions.md](2-design/4-decisions.md) - one settled decision, on the shape of the tags, which [Settings](../4-settings/index.md) later lets the user change, and the assumptions
- [5-review.md](2-design/5-review.md) - what the first design review found, on 29 December 2026, and how each finding was settled
- [8-second-review.md](2-design/8-second-review.md) - what the review of the revised design found
- [6-prompt.md](2-design/6-prompt.md) - started the session that brought the design up to date; spent
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did otherwise than the design, and the findings it cleared
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps

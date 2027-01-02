---
created: 2026-12-31
updated: 2027-01-02
---

# Group loose photos on a page of their own

## Status

Active.

| Stage        | Reviewed   | Findings                 |
|--------------|------------|--------------------------|
| Requirements | 2027-01-02 | 9: 9 fixed               |
| Design       | 2027-01-02 | 12: 11 fixed, 1 rejected |
| Build        | 2027-01-02 | 6: 6 fixed               |

Ungrouped shows the photos of the album that are in no group. The user selects several and names a group, which tags them in Immich. It leaves groups ready for text. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions: what becomes of the text of an old tag, where a published photo is picked to post again, and how a photo leaves a group
- [4-review.md](1-requirements/4-review.md) - what the review of the requirements found
- [1-prompt.md](2-design/1-prompt.md) - spent: it started the session that reviewed the requirements and wrote the design
- [2-design.md](2-design/2-design.md) - the design, with what changes and the order of the calls
- [3-tagging.md](2-design/3-tagging.md) - what is written to Immich, failures half-way, and "Undo"
- [4-pages.md](2-design/4-pages.md) - what each page shows and says
- [5-tasks-and-docs.md](2-design/5-tasks-and-docs.md) - the commits, and the text of the docs
- [6-decisions.md](2-design/6-decisions.md) - two settled decisions, on two departures from the wireframe and on what "Undo" selects, and the assumptions
- [7-review.md](2-design/7-review.md) - what the review of the design found
- [interfaces](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](2-design/unit-tests/1-index.md) - the test plan
- [wireframes](2-design/wireframes/1-index.md) - every view it adds or changes
- [1-prompt.md](3-build/1-prompt.md) - starts the session that builds the design
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the session that reviews the build
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did otherwise than designed, and what it fixed
- [4-review.md](3-build/4-review.md) - what the build review found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps
- [Its user flow](../../3-wireframes/1-index.md#ungrouped) - the wireframes, step by step

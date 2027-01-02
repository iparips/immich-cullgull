---
created: 2026-12-31
updated: 2027-01-02
---

# Publish approved groups on a schedule

## Status

Active.

| Stage        | Reviewed   | Findings               |
|--------------|------------|------------------------|
| Requirements | 2027-01-02 | 14, all 14 fixed       |
| Design       | 2027-01-02 | 21, all 21 fixed       |
| Build        | 2027-01-02 | 7: 5 fixed, 2 rejected |

"Approve for publication" puts a group in the Queue, and one group goes out at each posting time. It publishes through what [Publishing](../3-publishing/index.md) built, where "Publish now" is the only button. Part of [posting to Pixelfed](../../index.md), whose requirements it follows. It merges after [Suggested text and Inbox](../7-suggested-text-and-inbox/index.md), and joins the two.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions, and four assumptions
- [4-review.md](1-requirements/4-review.md) - what the review of the requirements found
- [Its user flow](../../3-wireframes/1-index.md#publishing) - the wireframes, step by step
- [01-prompt.md](2-design/01-prompt.md) - started the session that wrote the design. Spent
- [02-design.md](2-design/02-design.md) - the parts, how they work together, and the logging
- [03-one-group-per-time.md](2-design/03-one-group-per-time.md) - how a posting time sends one group, once, through restarts, retries and clock changes
- [04-queue.md](2-design/04-queue.md) - joining, leaving, pausing, the dates, the tables and the requests
- [05-pages.md](2-design/05-pages.md) - what each page shows and says
- [06-tasks.md](2-design/06-tasks.md) - the commits in build order, and the trial in a browser
- [07-docs.md](2-design/07-docs.md) - the text for the docs and the project's sections
- [08-decisions.md](2-design/08-decisions.md) - no open decision, and six assumptions
- [09-joining.md](2-design/09-joining.md) - what joins it to Suggested text and Inbox, built last
- [10-review.md](2-design/10-review.md) - what the reviews of the design found
- [Interfaces](2-design/interfaces/1-index.md) - the classes, signatures and construction sites
- [Unit tests](2-design/unit-tests/01-index.md) - the cases for each method
- [Wireframes](2-design/wireframes/01-index.md) - the pages, drawn
- [1-prompt.md](3-build/1-prompt.md) - starts the build
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the review of the build
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build did apart from the design, and what its trial showed
- [4-review.md](3-build/4-review.md) - what the review of the build found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps

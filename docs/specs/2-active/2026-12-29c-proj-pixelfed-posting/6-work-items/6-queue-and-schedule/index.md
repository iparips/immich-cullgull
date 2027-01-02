---
created: 2026-12-31
updated: 2027-01-02
---

# Publish approved groups on a schedule

## Status

Active.

| Stage        | Reviewed   | Findings         |
|--------------|------------|------------------|
| Requirements | 2027-01-02 | 14, all 14 fixed |
| Design       | no         |                  |
| Build        | no         |                  |

"Approve for publication" puts a group in the Queue, and one group goes out at each posting time. It publishes through what [Publishing](../3-publishing/index.md) built, where "Publish now" is the only button. Part of [posting to Pixelfed](../../index.md), whose requirements it follows. The design is written, but for the part that joins it to [Suggested text and Inbox](../7-suggested-text-and-inbox/index.md).

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions, and four assumptions
- [4-review.md](1-requirements/4-review.md) - what the review of the requirements found
- [Its user flow](../../3-wireframes/1-index.md#publishing) - the wireframes, step by step
- [1-prompt.md](2-design/1-prompt.md) - started the session that wrote the design. Spent
- [2-design.md](2-design/2-design.md) - the parts, how they work together, and the logging
- [3-one-group-per-time.md](2-design/3-one-group-per-time.md) - how a posting time sends one group, once, through restarts, retries and clock changes
- [4-queue.md](2-design/4-queue.md) - joining, leaving, pausing, the dates, the tables and the requests
- [5-pages.md](2-design/5-pages.md) - what each page shows and says
- [6-tasks.md](2-design/6-tasks.md) - the commits in build order, and the trial in a browser
- [7-docs.md](2-design/7-docs.md) - the text for the docs and the project's sections
- [8-decisions.md](2-design/8-decisions.md) - no open decision, and six assumptions
- [Interfaces](2-design/interfaces/1-index.md) - the classes, signatures and construction sites
- [Unit tests](2-design/unit-tests/1-index.md) - the cases for each method
- [Wireframes](2-design/wireframes/01-index.md) - the pages, drawn

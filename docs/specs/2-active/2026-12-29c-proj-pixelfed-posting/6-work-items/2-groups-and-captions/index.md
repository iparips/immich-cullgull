---
created: 2026-12-29
updated: 2027-01-01
---

# Show tagged groups with captions, as they will be sent

## Status

Active. The design has to be revised, as below.

| Stage        | Reviewed   | Findings                    |
|--------------|------------|-----------------------------|
| Requirements | 2027-01-01 | 12: 12 fixed                |
| Design       | 2026-12-29 | 13: 13 fixed                |
| Build        | no         |                             |

The requirements changed on 2026-12-31, after this design was written and reviewed. It has to be revised before it is built:

- Groups is a page of its own, and a bar leads to each page.
- The day access expires has to name its zone. src/posting/page/views/account-summary.tsx shows it without.
- [Settings](../4-settings/index.md) will let the user change the tag pattern later, so the design keeps cullgull/year-month/title in one place.
- A video is left out, and does not stop its group.
- "Read from Immich at {time}" has to name its zone, per [Dates and times](../../2-requirements/1-requirements.md#dates-and-times).
- "Publish now" and "Approve for publication" come with later features. Until then, a group's page has neither.

[Suggested text and Inbox](../7-suggested-text-and-inbox/index.md) now holds Mistral's part, so it does not change this design.

The Posts page shows each tagged group of one album, with every photo as it will be sent, and saves the caption and alt text. It leaves pictures and text ready to post by hand. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three assumptions, and no open decision
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-design.md](2-design/1-design.md) - how groups are found and kept
- [2-photos-and-text.md](2-design/2-photos-and-text.md) - the prepared file, saving text, and what stops a group
- [interfaces/1-index.md](2-design/interfaces/1-index.md) - every class, type and changed signature
- [unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the test plan
- [wireframes/1-index.md](2-design/wireframes/1-index.md) - the album box, a group, and a group with problems
- [3-tasks-and-docs.md](2-design/3-tasks-and-docs.md) - the commits and the text of the docs
- [4-decisions.md](2-design/4-decisions.md) - one settled decision, on the shape of the tags, which [Settings](../4-settings/index.md) later lets the user change, and the assumptions
- [5-review.md](2-design/5-review.md) - what the design review found and how each finding was settled
- [6-prompt.md](2-design/6-prompt.md) - starts the session that brings the design up to date
- [1-prompt.md](3-build/1-prompt.md) - starts the build session
- [2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session

---
created: 2026-12-31
updated: 2027-01-02
---

# Group loose photos on a page of their own

## Status

Active.

| Stage        | Reviewed   | Findings            |
|--------------|------------|---------------------|
| Requirements | 2027-01-02 | 9: 9 fixed          |
| Design       | no         |                     |
| Build        | no         |                     |

Ungrouped shows the photos of the album that are in no group. The user selects several and names a group, which tags them in Immich. It leaves groups ready for text. Part of [posting to Pixelfed](../../index.md), whose requirements it follows.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions: what becomes of the text of an old tag, where a published photo is picked to post again, and how a photo leaves a group
- [4-review.md](1-requirements/4-review.md) - what the review of the requirements found
- [1-prompt.md](2-design/1-prompt.md) - starts the session that reviews the requirements and writes the design
- [Its user flow](../../3-wireframes/1-index.md#ungrouped) - the wireframes, step by step

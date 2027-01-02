---
created: 2026-12-31
updated: 2027-01-02
---

# Suggest text with Mistral, and list what needs the user

## Status

Active.

| Stage        | Reviewed   | Findings     |
|--------------|------------|--------------|
| Requirements | 2027-01-02 | 10: 10 fixed |
| Design       | no         |              |
| Build        | no         |              |

Mistral writes a caption, hashtags and alt text for each group, and the user reviews them. The Inbox lists what needs the user. Part of [posting to Pixelfed](../../index.md).

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions: groups that are ready, groups from before, and the language
- [4-what-mistral-gets.md](1-requirements/4-what-mistral-gets.md) - what is sent, what comes back, and the trending tags
- [5-review.md](1-requirements/5-review.md) - what the review of the requirements found
- [Its user flows](../../3-wireframes/1-index.md#inbox) - the wireframes of the Inbox, and of [reviewing groups](../../3-wireframes/1-index.md#reviewing-groups)
- [1-prompt.md](2-design/1-prompt.md) - starts the session that reviews the requirements and writes the design

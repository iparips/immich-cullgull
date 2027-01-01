---
created: 2026-12-31
updated: 2027-01-01
---

# Suggest text with Mistral, and list what needs the user

## Status

Active.

| Stage        | Reviewed | Findings                |
|--------------|----------|-------------------------|
| Requirements | no       | Drafted before the split |
| Design       | no       |                         |
| Build        | no       |                         |

Mistral writes a caption, hashtags and alt text for each group, and the user reviews them. The Inbox lists what needs the user. Part of [posting to Pixelfed](../../index.md).

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the check to run by hand
- [Its user flows](../../3-wireframes/1-index.md#inbox) - the wireframes of the Inbox, and of [reviewing groups](../../3-wireframes/1-index.md#reviewing-groups)

## For The Requirements

- "Approve for publication" comes with the Queue, which may be built at the same time. Until it is there, "Publish now" alone ends a review.
- [Publishing](../3-publishing/index.md) adds an empty Settings page. This adds Mistral's tick to it.

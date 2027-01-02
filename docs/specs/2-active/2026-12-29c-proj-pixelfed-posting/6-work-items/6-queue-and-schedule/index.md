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

"Approve for publication" puts a group in the Queue, and one group goes out at each posting time. It publishes through what [Publishing](../3-publishing/index.md) built, where "Publish now" is the only button. Part of [posting to Pixelfed](../../index.md), whose requirements it follows. Nothing is designed yet.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions, and four assumptions
- [4-review.md](1-requirements/4-review.md) - what the review of the requirements found
- [Its user flow](../../3-wireframes/1-index.md#publishing) - the wireframes, step by step
- [1-prompt.md](2-design/1-prompt.md) - starts the session that reviews the requirements and writes the design

## For The Design

- It merges after [Suggested text and Inbox](../7-suggested-text-and-inbox/index.md), and builds [what needs both](../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two).
- The container's clock need not be in the user's time zone, so posting times are worked out from the zone saved in Settings.
- A restart just before, during or after a posting time must neither skip the group nor send it twice.
- An automatic retry is safe only when nothing was posted. An unknown result goes through the look at recent posts first.

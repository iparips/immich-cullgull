---
created: 2026-12-31
updated: 2026-12-31
---

# Publish approved groups on a schedule

## Status

Active.

| Stage  | Reviewed | Findings |
|--------|----------|----------|
| Design | no       |          |
| Build  | no       |          |

"Approve for publication" puts a group in the Queue, and one group goes out at each posting time. It comes last, since it publishes through what [Publishing](../3-publishing/index.md) builds. Until then, "Publish now" is the only button. Part of [posting to Pixelfed](../../index.md), whose requirements it follows. Nothing is designed yet.

- [Its requirements](../../1-requirements/6-queue-and-schedule.md) - what it does
- [Its user flow](../../1-requirements/pages/3-user-flows.md#publishing) - the wireframes, step by step

## For The Design

- The container's clock need not be in the user's time zone, so posting times are worked out from the zone saved in Settings.
- A restart just before, during or after a posting time must neither skip the group nor send it twice.
- An automatic retry is safe only when nothing was posted. An unknown result goes through the look at recent posts first.

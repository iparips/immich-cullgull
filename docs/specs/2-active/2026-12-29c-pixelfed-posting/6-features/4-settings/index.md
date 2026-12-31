---
created: 2026-12-31
updated: 2026-12-31
---

# Set up posting on a Settings page

## Status

Active.

| Stage        | Reviewed | Findings                    |
|--------------|----------|-----------------------------|
| Requirements | no       | Drafted from the whole spec |
| Design       | no       |                             |
| Build        | no       |                             |

The Settings page saves the Immich key, the album and the tag pattern, and holds the Pixelfed sign-in. It also brings the bar that leads to the other pages. The posting times come with [Queue and schedule](../6-queue-and-schedule/index.md), and Mistral's tick with [Suggested text and Inbox](../7-suggested-text-and-inbox/index.md). Part of [posting to Pixelfed](../../index.md), whose requirements it follows. Nothing is designed yet.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - one settled decision, on the tag pattern
- [Its user flow](../../3-wireframes/1-index.md#setting-it-up) - the wireframes, step by step

## For The Design

- src/posting/server/posting-config.ts reads the key from .env, and src/main.ts starts the Posts page only when it is there. Both change.
- docs/user/posting/index.md and README.md tell the user to put the key in .env.
- The day access expires is already shown, by src/posting/page/views/account-summary.tsx, without a time zone. It has to name one, per [Dates and times](../../2-requirements/1-requirements.md#dates-and-times).
- The key has two more permissions than before, tag.create and tag.asset.

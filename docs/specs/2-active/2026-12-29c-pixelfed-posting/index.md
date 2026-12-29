---
created: 2026-12-29
updated: 2026-12-29
---

# Post tagged photos to Pixelfed by hand

## Status

Active.

| Stage        | Reviewed     | Findings   |
|--------------|--------------|------------|
| Requirements | 2026-12-29   | 9: 9 fixed |
| Design       | per sub-spec |            |
| Build        | per sub-spec |            |

A Posts page shows each tagged group of photos in one Immich album. The user types a caption and presses Publish, and the group goes to their Pixelfed account.

## Requirements

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the Posts page does
- [2-decisions.md](1-requirements/2-decisions.md) - one settled decision, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand, and the sub-spec each waits for
- [4-pixelfed-facts.md](1-requirements/4-pixelfed-facts.md) - how Pixelfed signs in, takes uploads and handles a repeated post
- [5-review.md](1-requirements/5-review.md) - what the requirements review found and how each finding was settled

## Sub-specs

Built in this order, each leaving a working tool:

1. [Connecting Pixelfed](2-sub-specs/1-connecting-pixelfed/index.md) - the page at its own address, the encrypted database and the account
2. [Groups and captions](2-sub-specs/2-groups-and-captions/index.md) - the album's groups, the photos as they will be sent, and their text
3. [Publishing](2-sub-specs/3-publishing/index.md) - the button, the protection against double posts, and the history

---
created: 2026-12-29
updated: 2026-12-31
---

# Post tagged photos to Pixelfed on a schedule

## Status

Active.

| Stage        | Reviewed     | Findings                                                          |
|--------------|--------------|-------------------------------------------------------------------|
| Requirements | 2026-12-31   | Round 2, 11: 10 fixed, 1 parked (D9). D10 is open too             |
| Design       | per sub-spec |                                                                   |
| Build        | per sub-spec |                                                                   |

A Posts page turns the loose photos of one Immich album into groups, each with a caption, hashtags and alt text suggested by Mistral. The user reviews many groups ahead and approves them for publication. They go to their Pixelfed account one at a time, on a schedule, or at once with "Publish now".

## Requirements

- [1-requirements.md](2-requirements/1-requirements.md) - why, and what the Posts page does
- [2-decisions.md](2-requirements/4-decisions.md) - two open decisions, six settled ones, and the assumptions
- [3-acceptance-criteria.md](2-requirements/3-acceptance-criteria.md) - the checks to run by hand, and the sub-spec each waits for
- [4-pixelfed-facts.md](4-architecture/2-pixelfed-facts.md) - how Pixelfed signs in, takes uploads and handles a repeated post
- [5-review.md](2-requirements/5-review.md) - what the requirements review found and how each finding was settled
- [6-queue-and-schedule.md](6-features/6-queue-and-schedule/1-requirements/1-requirements.md) - the two ways to publish, the Queue and its posting times
- [pages](2-requirements/6-pages.md) - what Settings, the Inbox, Ungrouped and suggested text do, with the architecture and user flows of the whole feature

## Sub-specs

Built in this order, each leaving a working tool. The folder numbers are the order they were written in:

1. [Connecting Pixelfed](6-features/1-connecting-pixelfed/index.md) - the page at its own address, the encrypted database and the account. Built
2. [Settings](6-features/4-settings/index.md) - the Immich key, the album, the tag pattern and the account on one page
3. [Ungrouped](6-features/5-ungrouped/index.md) - a grid of loose photos, to select and group
4. [Groups and captions](6-features/2-groups-and-captions/index.md) - the groups, their suggested text and its review, and the Inbox
5. [Publishing](6-features/3-publishing/index.md) - "Publish now", the protection against double posts, and the history
6. [Queue and schedule](6-features/6-queue-and-schedule/index.md) - approving for publication, the order, and the posting times

The designs of 4 and 5 were written before the requirements changed on 2026-12-31, and have to be revised before they are built.

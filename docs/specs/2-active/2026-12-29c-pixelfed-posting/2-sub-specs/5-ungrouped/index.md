---
created: 2026-12-31
updated: 2026-12-31
---

# Group loose photos on a page of their own

## Status

Active.

| Stage  | Reviewed | Findings |
|--------|----------|----------|
| Design | no       |          |
| Build  | no       |          |

Ungrouped shows the photos of the album that are in no group. The user selects several and names a group, which tags them in Immich. It leaves groups ready for text. Part of [posting to Pixelfed by hand](../../index.md), whose requirements it follows. Nothing is designed yet.

- [Its requirements](../../1-requirements/pages/1-index.md#ungrouped) - what it does
- [Its user flow](../../1-requirements/pages/3-user-flows.md#ungrouped) - the wireframes, step by step

## For The Design

- The culling grid, its selection and its right-click menu are in src/culling, which posting cannot import. What both use moves to src/shared first, in commits of its own.
- Finding the groups in the album is designed in [Groups and captions](../2-groups-and-captions/1-design/1-design.md#reading-the-groups), which is now built later. That part moves here.
- Starting Mistral once a group is made belongs to Groups and captions.

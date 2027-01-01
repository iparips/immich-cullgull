---
created: 2026-12-31
updated: 2027-01-02
---

# Group loose photos on a page of their own

## Status

Active.

| Stage        | Reviewed | Findings                    |
|--------------|----------|-----------------------------|
| Requirements | no       | Drafted from the whole spec |
| Design       | no       |                             |
| Build        | no       |                             |

Ungrouped shows the photos of the album that are in no group. The user selects several and names a group, which tags them in Immich. It leaves groups ready for text. Part of [posting to Pixelfed](../../index.md), whose requirements it follows. Nothing is designed yet.

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - two settled decisions: where a published photo is picked to post again, and how a photo leaves a group
- [1-prompt.md](2-design/1-prompt.md) - starts the session that reviews the requirements and writes the design
- [Its user flow](../../3-wireframes/1-index.md#ungrouped) - the wireframes, step by step

## For The Design

- Taking out the last photo leaves a group with none. The design says what becomes of its text.
- The grid, its selection and its right-click menu come from src/shared, once [Shared grid](../8-shared-grid/index.md) has moved them there. The view of one large photo does not move, so this feature needs [its own, and three more things](../8-shared-grid/1-design/2-design.md#for-ungrouped).
- Finding the groups in the album is designed in [Groups and captions](../2-groups-and-captions/2-design/1-design.md#reading-the-groups), which is built first. This feature uses it.
- Starting Mistral once a group is made belongs to [Suggested text and Inbox](../7-suggested-text-and-inbox/index.md).

---
created: 2027-01-01
updated: 2027-01-01
---

# Move the culling grid to shared code

## Status

Active. Enabling work: it changes nothing for the user, and makes [Ungrouped](../5-ungrouped/index.md) possible.

| Stage  | Reviewed | Findings |
|--------|----------|----------|
| Design | no       |          |
| Build  | no       |          |

Ungrouped shows loose photos in a grid that works as the culling grid does. That grid is in src/culling, which posting cannot import. This moves the parts both pages need to src/shared. Part of [posting to Pixelfed](../../index.md).

It has no requirements stage, since it adds nothing to require. It is done when:

- The grid, the selection, the right-click menu and "Thumbnail size" are in src/shared, and culling uses them from there.
- Every test of the culling page passes, changed only in what it imports.
- Nothing the user sees or presses on the culling page has changed.

[1-prompt.md](1-design/1-prompt.md) starts the design's session.

## For The Design

- Shared code holds no culling rule, so picks, culls and what the menu offers stay in culling, and are passed in.
- The code is in src/culling/page, mostly under hooks/grid and views/grid, with its shortcuts under hooks/shortcuts.
- The thumbnail size is saved in the browser under a name of culling's own. Each page has to keep its own.
- No other culling work should be under way while it moves.

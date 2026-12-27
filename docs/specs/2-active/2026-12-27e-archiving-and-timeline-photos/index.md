---
created: 2026-12-27
updated: 2026-12-27
---

# Archive photos, and cull the whole timeline

## Status

Active.

| Stage        | Reviewed   | Findings                |
|--------------|------------|-------------------------|
| Requirements | 2026-12-27 | 10: 9 fixed, 1 rejected |
| Design       | no         |                         |
| Build        | no         |                         |

A first version was built before this spec, on the branch album-culling-page. These parts of it are to change:

- It archives a photo as soon as Archive is pressed, which D2 replaces.
- It shows an album's archived photos, which D3 hides.
- It needs a pick to finish a group, which D4 changes.
- It tags a cull "cull", which D6 renames.

- [1-requirements.md](1-requirements/1-requirements.md) - why, and what the user can do
- [decisions](1-requirements/decisions/1-index.md) - six settled decisions, and the assumptions
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand once it is built
- [3-review.md](1-requirements/3-review.md) - what the requirements review found and how each finding was settled
- [1-prompt.md](2-design/1-prompt.md) - starts the design session

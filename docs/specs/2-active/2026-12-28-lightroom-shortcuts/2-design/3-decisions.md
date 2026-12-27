---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions

No decision is open.

## Assumptions

- About 0.1 s for 50 photos, and 0.8 s for 500, is quick enough. Both were measured in headless Chrome with 40,000 made-up photos, from pressing X to seeing the culls. If 500 feels slow, CullSession needs a call that marks many in one change.

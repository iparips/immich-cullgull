---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: The Design

No decision is open. The three assumptions the requirements made were tried in a copy of the repo and hold, so none is left:

- Fallow's boundaries express the three sides, and run within `bun run build`.
- A rule can name src/posting before the folder exists.
- Bundling the page from its new folder still writes index.html at the top of dist.

[5-import-rules.md](5-import-rules.md) has the evidence.

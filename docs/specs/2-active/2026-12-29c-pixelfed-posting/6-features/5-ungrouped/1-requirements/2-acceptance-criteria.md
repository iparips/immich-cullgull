---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: Ungrouped

## Setup

- An Immich album holding five photos with no tag
- An Immich key that also has tag.create and tag.asset
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Grouping photos

```gherkin
Given five photos under Ungrouped
When  the user selects three, presses G and types the title Night Market
Then  the three leave the grid, and carry a tag ending in night-market in Immich
```

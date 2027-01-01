---
created: 2026-12-31
updated: 2027-01-01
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

### Taking a photo out of a group

```gherkin
Given the group Night Market, with three photos
When  the user opens its page, clicks one photo and presses U
Then  the group has two photos, the third is under Ungrouped, and its night-market tag is gone in Immich
```

### Posting a published photo again

Waits for Publishing.

```gherkin
Given a published group, and two photos in no group
When  the user ticks "Show published", selects one published photo and the two others, and presses G
Then  the new group holds all three, and the published group is unchanged in the History
```

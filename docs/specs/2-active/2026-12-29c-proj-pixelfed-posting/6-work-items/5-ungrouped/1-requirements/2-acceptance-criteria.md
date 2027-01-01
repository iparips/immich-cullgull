---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: Ungrouped

## Setup

- An Immich album holding five photos with no tag
- An Immich key for posting that also has tag.create and tag.asset
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Grouping photos

```gherkin
Given five photos under Ungrouped
When  the user selects three, presses G, types the title Night Market and presses "Group"
Then  the three carry a tag ending in night-market in Immich
```

### Undoing a grouping

```gherkin
Given the group Night Market, just made
When  the user presses "Undo"
Then  no photo in Immich carries the night-market tag
```

### Taking a photo out of a group

```gherkin
Given the group Night Market, with three photos
When  the user opens its page, clicks one photo and presses U
Then  that photo's night-market tag is gone in Immich, and the other two keep theirs
```

### A key that may not tag

```gherkin
Given a key for posting without tag.create and tag.asset
When  the user groups three photos
Then  the page names the permission that is missing
And   the three photos are still under Ungrouped
```

### Choosing among many photos

```gherkin
Given an album of several hundred photos
When  the user scrolls to the middle, groups ten photos and carries on
Then  the grid stays where it was, and the wait after "Group" is short enough to group many times in a row
```

If the wait is long, the cause is known: after each grouping Cullgull searches Immich once for every tag under cullgull.

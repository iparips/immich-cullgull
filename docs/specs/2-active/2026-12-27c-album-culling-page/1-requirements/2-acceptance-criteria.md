---
created: 2026-12-27
updated: 2026-12-27
---

# Acceptance Criteria

## Setup

- The page running on this Mac, with an Immich API key entered
- A test album of about 20 spare photos, some taken seconds apart, none picked
- One of those photos also in a second album

### Auto-grouping gives sensible groups

```gherkin
Given the test album is open
When  the user runs the automatic grouping
Then  shots taken seconds apart are grouped together
```

### Deleting the rest of a group takes hidden photos, not ungrouped ones

```gherkin
Given a group of four is open, with one photo picked, one hidden and one ungrouped
When  the user presses delete the rest
Then  only the hidden photo and the untouched one are in Immich's trash
```

### Two similar photos can be told apart

```gherkin
Given two similar photos are side by side
When  the user zooms in on a face in one, then moves the zoomed area
Then  the other follows both times, sharp enough to choose between them
```

### The user can carry on after closing the page

```gherkin
Given the user has culled the first two groups, picking a photo in each
When  the user closes the page, opens the album again and runs the automatic grouping
Then  the group selected is the first one not yet looked at
```

### Other albums are visible before deleting

```gherkin
Given the photo in the second album is not picked
When  the user selects all the unpicked photos
Then  the review shows the second album's name under that photo
```

### The rest goes to the trash and can come back

```gherkin
Given photos were picked before the page was last closed, and the review shows the rest
When  the user confirms, then restores one photo from Immich's trash
Then  only the picked photos and the restored one are in the album
```

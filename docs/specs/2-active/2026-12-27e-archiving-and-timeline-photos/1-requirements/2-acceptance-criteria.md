---
created: 2026-12-27
updated: 2026-12-27
---

# Acceptance Criteria

## Setup

- The page running on this Mac, with asset.update added to the Immich API key
- A test album of about 20 spare photos, some taken seconds apart, none picked, culled or archived
- Immich open in another tab

### The timeline shows what Immich shows

```gherkin
Given Immich's own Photos page, scrolled to a day with several photos
When  the user opens "All photos in the timeline" and chooses that year
Then  every photo of that day is in the grid
```

A photo inside a stack may show here and not in Immich, which shows a stack as one photo.

### The whole timeline is quick enough to use

```gherkin
Given the user's own timeline
When  the user opens "All photos in the timeline", then chooses a year
Then  neither wait feels too long to do every day
```

### Finishing a group archives the marked photo in Immich

```gherkin
Given a group of four being compared, with one photo picked and one marked for archiving
When  the user presses the button that finishes the group
Then  Immich's archive holds the marked photo
```

A message naming 403 means the API key lacks asset.update.

### Undoing a finished group restores Immich

```gherkin
Given the group above, just finished
When  the user presses undo
Then  Immich shows all four photos in the timeline again
```

### Archiving from the grid can be undone

```gherkin
Given three photos selected in the album's grid
When  the user archives them, then presses undo
Then  Immich shows all three in the timeline again
```

### A mark for archiving outlasts the page

```gherkin
Given one photo marked for archiving in a group that is not finished
When  the user closes the page and opens the album again
Then  the photo is still marked for archiving
```

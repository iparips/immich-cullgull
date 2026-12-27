---
created: 2026-12-27
updated: 2026-12-27
---

# Acceptance Criteria

## Setup

- The page running on this Mac, in the browser the user culls with
- A test album of about 20 spare photos, some taken seconds apart, none picked

### Going back retraces the photos, then the grid, then the list of albums

```gherkin
Given the user chose the test album, opened a photo and pressed the right arrow twice
When  the user presses the browser's back button five times
Then  it shows the second photo, the first, the grid, then the list of albums, then the page before this one
```

### Swiping back from a group loses nothing

```gherkin
Given the album is grouped by time and the second group is open
When  the user swipes back on the trackpad, then swipes forward
Then  the grid shows every group, and then the second group is open again
```

### Groups survive an accidental refresh

```gherkin
Given a group made by hand is open, beside groups made by time
When  the user refreshes the page
Then  the same group is open, and the grid still shows the others
```

### A finished group does not come back

```gherkin
Given a group was finished with "Next group"
When  the user closes the tab and opens the album again
Then  the grid shows the other groups, and not that one
```

### A bookmark opens the same photo after others are deleted

```gherkin
Given a bookmark to one photo, and an earlier photo deleted since
When  the user opens the bookmark in a new tab
Then  the bookmarked photo shows
```

---
created: 2026-12-27
updated: 2026-12-27
---

# Acceptance Criteria

## Setup

- The page running on this Mac, in the browser the user culls with
- A test album of about 20 spare photos, some taken seconds apart, none picked

### The back button leaves the page only from the list of albums

```gherkin
Given the user came to the page from another website, chose the test album and opened a photo
When  the user presses the browser's back button three times
Then  the other website shows, and not before the third press
```

### Swiping back from a group loses nothing

```gherkin
Given the album is grouped by time and the second group is open
When  the user swipes back on the trackpad, then swipes forward
Then  the second group is open again, with every other group still in the grid
```

### Groups survive an accidental refresh

```gherkin
Given a group made by hand is open, beside groups made by time
When  the user refreshes the page
Then  the same group is open, with every other group still in the grid
```

### A bookmark opens the same photo after others are deleted

```gherkin
Given a bookmark to one photo, and an earlier photo deleted since
When  the user opens the bookmark in a new tab
Then  the bookmarked photo shows
```

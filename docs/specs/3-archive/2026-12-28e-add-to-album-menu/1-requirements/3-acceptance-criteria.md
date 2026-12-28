---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich, with an API key that has every permission the README lists
- A test album of spare photos, open in the grid
- Several other albums, among them "Beach" and "Recipes"

### A selection goes into an album

```gherkin
Given five photos selected in the grid
When  the user right-clicks one of them and chooses "Beach"
Then  Immich shows all five in "Beach"
And   they are still in the test album
```

### Deleting a cover photo leaves the top album alone

```gherkin
Given a photo just added to "Beach" on this page
When  the user deletes the cover photo of "Recipes" here, then right-clicks another photo
Then  "Beach" is still at the top of the menu
```

### A new album is made with the photos in it

```gherkin
Given three photos selected in the grid
When  the user right-clicks one, chooses "New album" and names it
Then  Immich has an album with that name, holding the three photos
```

### A missing permission is explained

```gherkin
Given an API key without albumAsset.create
When  the user adds a photo to "Beach"
Then  the page says that the key lacks albumAsset.create
```

### The menu fits near the edge of the window

```gherkin
Given a library with too many albums to fit in the menu
When  the user right-clicks a photo near the bottom right of the window
Then  the whole menu is on screen
```

### Searching many albums is quick

```gherkin
Given a library with too many albums to fit in the menu
When  the user types part of an album's name in the search bar
Then  the album shows without a noticeable wait
```

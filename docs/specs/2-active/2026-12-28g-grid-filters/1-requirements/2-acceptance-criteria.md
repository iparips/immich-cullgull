---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria: Grid Filters

## Setup

- The page running against a real Immich
- An album holding landscape and portrait photos, some starred, some picked without a star, and some unpicked
- A second album, empty, to stand for the photo frame's

### The three blocks read as separate

```gherkin
Given the album open in the grid
When  the user looks at the View section
Then  filter, sort and group read as three blocks, without headings to say so
```

### The photo frame's photos can be found and added

```gherkin
Given the album open in the grid
When  the user chooses "Starred or Picked" and "Landscape"
And   selects every photo shown and adds them to the second album
Then  the second album in Immich holds the liked landscape photos and no portraits
```

### A photo turned on its side counts as it looks

```gherkin
Given a photo the phone saved sideways, which Immich shows upright as a portrait
When  the user chooses "Portrait"
Then  the grid shows that photo
```

### Shortcuts work straight after a dropdown

Run it for each dropdown in the View section, in Chrome.

```gherkin
Given a photo with the focus
When  the user chooses from the dropdown with the mouse, then presses P
Then  the focused photo is picked or unpicked, with no click in between
```

### The longest delete label fits its button

```gherkin
Given an album with a pick, and unpicked photos of both orientations
When  the user chooses a year and "Landscape"
Then  the words of "Delete the unpicked", with its year and hidden count, fit the button
```

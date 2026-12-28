---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich, with an API key that has every permission the README lists
- A test album of spare photos, "Holiday", open in the grid
- Other albums named "Beach", "Prints" and "Recipes", and a few with names too long for one line of a card
- One photo of "Holiday" that is in all of them, and five of which three are in "Beach"

### The card's list is readable

```gherkin
Given a photo in several other albums, some with long names
When  the user looks at its card in the grid
Then  every line names one album, with a short name beside "Also in:"
And   the last line says how many more there are, when some do not fit
And   the card is as high as the cards beside it
```

### Unticking takes photos out in Immich

```gherkin
Given five selected photos, three of them in "Beach"
When  the user right-clicks one and unticks "Beach, 3 of 5"
Then  Immich shows none of the five in "Beach"
And   all five are still in the library and in "Holiday"
```

### Undo puts a photo back in the open album

```gherkin
Given a culled photo that the user has just taken out of "Holiday" by unticking it
When  the user closes the menu and presses Z
Then  Immich shows the photo in "Holiday" again
And   it is back in the grid, still culled
```

### Several albums can be sorted in one visit to the menu

```gherkin
Given a photo in "Beach", "Prints" and "Recipes"
When  the user unticks "Prints" and "Recipes", then ticks "Recipes" again
Then  the menu stays open throughout
And   Immich shows the photo in "Beach" and "Recipes", and not in "Prints"
```

### A missing permission is explained

```gherkin
Given an API key without albumAsset.delete
When  the user unticks "Beach" for a photo
Then  the page says that the key lacks albumAsset.delete
And   "Beach" is still ticked
```

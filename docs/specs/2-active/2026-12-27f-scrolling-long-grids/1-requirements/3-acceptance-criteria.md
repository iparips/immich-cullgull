---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running on this Mac, in the browser the user culls with
- An Immich timeline of at least ten thousand photos, taken over several years
- A photo there in several albums with long names, and a video there with a long file name, in a group and marked to archive

### Scrolling to old photos keeps up

```gherkin
Given the timeline has just opened
When  the user drags the scrollbar to the middle
Then  the photos there show within about a second
```

### The scrollbar reaches the oldest photo

```gherkin
Given the timeline has just opened, newest first
When  the user drags the scrollbar to the end
Then  the oldest photo is the last one in the grid
```

### Keys stay quick far down

```gherkin
Given the grid is scrolled to the end and a photo there is clicked
When  the user holds an arrow key down
Then  the highlight keeps up with the key, and stays in view
```

### Going back lands on the same photo

```gherkin
Given a photo far down the timeline is open on its own
When  the user presses Escape
Then  the grid shows at once, with that photo highlighted and in view
```

### A selection survives scrolling away

```gherkin
Given a long range of photos is selected with Shift and a click
When  the user scrolls far from it, then back
Then  every photo in the range still shows as selected
```

### Cells line up

```gherkin
Given a photo in several albums with long names, and another with a long file name and many labels
When  the user finds them in the grid
Then  their cells are as tall as the rest, with every label readable
```

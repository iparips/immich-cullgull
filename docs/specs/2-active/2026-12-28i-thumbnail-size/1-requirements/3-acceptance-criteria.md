---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria: Thumbnail Size

## Setup

- The page running against a real Immich, in Chrome on a high-density screen
- An album of several hundred photos, landscape and portrait, some in groups and some marked

### Dragging the slider feels smooth

```gherkin
Given the album open in the grid, scrolled half-way down
When  the user drags "Thumbnail size" slowly from one end to the other
Then  the photos grow with the drag, without stalls
```

### The place in the grid holds

```gherkin
Given a focused photo in view, half-way down the album
When  the user drags the slider to its highest setting and back
Then  that photo is still in view
```

### Large photos are sharp

```gherkin
Given the slider at its highest setting
When  the photos in view have finished loading
Then  they look sharp, with no blurring from stretching
```

### Scrolling at the largest size stays usable

```gherkin
Given the slider at its highest setting
When  the user scrolls fast through the album and stops
Then  the photos in view show at once or shortly after, blurred at first at worst
```

### Shortcuts work straight after the slider

```gherkin
Given a photo with the focus
When  the user moves the slider with the mouse, then presses P
Then  the focused photo is picked or unpicked, with no click in between
```

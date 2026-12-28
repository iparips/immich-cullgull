---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- A running Immich v4.0.1, with spare photos that may be changed
- An API key with the permissions the README lists
- A favourite photo with a visibly tilted horizon, in two albums, with a description and a place

### The grid makes a horizon easy to level

```gherkin
Given the tilted photo is open in the crop tool
When  the user drags the tilt slider
Then  the photo turns smoothly, and the finer grid is easy to line the horizon up against
```

### A tilted photo never shows a blank corner

```gherkin
Given a portrait 3:2 frame over the photo
When  the user tilts it to 45 degrees, then moves and zooms it as far as it goes
Then  the frame is filled by the photo throughout
```

### A crop with no tilt stays the same photo in Immich

```gherkin
Given a photo that is not a live photo, since Immich refuses to edit those
When  the user crops it without tilting it, and saves
Then  Immich shows the same photo cropped, and its own editor can remove the crop
```

### A levelled photo carries the original's details

```gherkin
Given the tilted favourite photo
When  the user levels it and saves
Then  Immich shows a level photo named with the "-cropped" suffix
And   it has the original's date, place, camera, description, favourite and both albums
```

### An iPhone photo is never replaced by a small copy

```gherkin
Given a HEIC photo, and Immich's full-size image setting switched off since before it was uploaded
When  the user levels it and saves
Then  the page refuses and names the setting, and the photo is unchanged in Immich
```

### The original is kept as a backup

```gherkin
Given the tilted favourite photo, just levelled and saved
When  the user opens Archive in Immich
Then  the original is there, uncropped, in no album and not a favourite
```

### Undo puts the original back

```gherkin
Given the tilted favourite photo, just levelled and saved
When  the user presses Z
Then  the original is out of the archive and back in both albums as a favourite, and the new photo is in Immich's trash
```

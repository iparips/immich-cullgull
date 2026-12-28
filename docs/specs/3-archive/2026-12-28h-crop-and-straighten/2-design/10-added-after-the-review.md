---
created: 2026-12-28
updated: 2026-12-28
---

# Added After The Build Review

The user tried the tool once its build was reviewed, and asked for the changes below. They were built without a design of their own, and no stage review covers them. Where another page of this design differs, this one holds.

## Dragging

| Where the drag starts   | What it does                                                        |
|-------------------------|---------------------------------------------------------------------|
| A corner of the frame   | Resizes the frame in its shape, with the opposite corner held still |
| Inside the frame        | Moves the photo behind it                                           |
| Anywhere outside it     | Tilts the photo by as much as the pointer turns around the centre   |

- Thick white angles mark the corners. FrameResizer stops a corner where the frame meets the photo's edge, and at the smallest frame.
- A resized frame shows in its place while it is dragged. Once let go, it is drawn as large as fits again.
- Scrolling, + and - still zoom, inside the frame and outside it.
- The browser may never tell of a release. DragTracker therefore also ends a drag at the first move without a button, or at the next press.
- useOutsideTilt keeps a press outside the frame from react-easy-crop, which would move the photo. It must then also stop the browser from dragging the image itself.

## The Finer Grid

It shows from when the tilt changes until one second after the tilt has rested and the mouse button is up. It stays for as long as the button is held.

## Keys And Buttons

- R opens the tool in place of C, as in Lightroom. The button reads "Crop (R)". Within the tool, R still resets.
- "Black out (L)" stands after "Reset (R)", and stays pressed while on. It makes all that the crop cuts off black, where it is otherwise dimmed. Its line in the shortcuts pane is "Black out what the crop cuts off".

## Changing An Earlier Crop

An untilted crop is an edit, so Immich itself holds the whole photo and the frame. A crop that made a new photo opens on the original from Immich's archive, with the earlier frame on it.

1. EarlierCrop.find looks the open photo up among the crops kept, and the tool reads the original in its place.
2. On saving, SessionRecropper.save undoes the earlier crop, with the mark, favourite and albums that the new photo has by then.
3. It crops the original anew. The earlier new photo is in Immich's trash by then.
4. The page shows both changes at once, so the original never appears in between.

Undo afterwards goes back to the original, not to the earlier crop.

### Where The Crops Are Kept

CropRepository keeps the last 500 in localStorage, under immich-keepers.crops: the new photo's ID, what Undo sends for the original, and the frame. They outlast a reload, but only in that browser. The undo history does not.

### When The New Photo Opens Itself

- Immich's trash is off, since the earlier new photo could not be taken away.
- The new photo was edited in Immich since, and that edit would be lost.
- The original cannot be read, or is in Immich's trash. The session then forgets the crop until the album is opened again.

## Messages

- A crop or its undo that Immich stored, with no answer to any read after it: "Immich took the change, but then stopped answering. Reload the page in a moment."
- The earlier crop could not be undone: "The earlier crop could not be replaced. REASON"
- It was undone, but the new crop was refused: "REASON The earlier crop was undone first, so this is the original."
- A photo in the trash: "This photo is in Immich's trash."

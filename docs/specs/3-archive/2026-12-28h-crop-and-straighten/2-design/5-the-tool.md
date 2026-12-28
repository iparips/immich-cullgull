---
created: 2026-12-28
updated: 2026-12-28
---

# The Crop Tool

The labels and texts here are exact. [The wireframes](wireframes/1-index.md) show where they go. [10-added-after-the-review.md](10-added-after-the-review.md) holds what changed since.

## Table of Contents

1. [Opening And Closing](#opening-and-closing)
2. [The Frame](#the-frame)
3. [No Blank Corner](#no-blank-corner)
4. [Using react-easy-crop](#using-react-easy-crop)
5. [The Grid](#the-grid)
6. [Keys](#keys)
7. [Warnings Before Saving](#warnings-before-saving)
8. [When Save Is Disabled](#when-save-is-disabled)
9. [Messages](#messages)

## Opening And Closing

- PhotoScreen (new) holds whether the tool is open, and shows CropView (new) or PhotoView. Each has its own shortcuts, so none of the photo's keys work in the tool.
- "Crop (C)" stands after "Archive (Shift+A)" in the Commit section. A video has neither the button nor the key.
- The tool reads CropStart from the server: the photo's size, its turn, the crop it has, and whether it is a live photo. Until then it says "Opening the photo".
- "Cancel (Esc)" closes it. Saving closes it by showing the cropped photo.
- While a save runs, every control is disabled and "Save (Enter)" reads "Saving".

## The Frame

CropFrame (new) holds the frame's centre, width, height and tilt, in pixels of the photo after its turn and before its tilt. The frame stands still and upright on the screen, and the photo moves behind it.

- At the start it is the crop the photo has, or else the whole photo.
- "Original", "1:1", "5:4", "4:3", "3:2" and "16:9" choose the shape.
- "Landscape" and "Portrait" turn it. With a square shape those two are disabled.
- A crop made in Immich with another shape shows no shape pressed, and keeps its own until one is chosen.
- Choosing a shape keeps the centre, and makes the frame as large as fits.
- "Reset (R)" goes back to the start.

## No Blank Corner

CropDraft (new) holds the frame the user asked for, and shows CropFrame.fitInside of it. Tilting back therefore zooms back out. For a photo of size W by H, a frame of size w by h and a tilt t:

```text
hx = (w * |cos t| + h * |sin t|) / 2     how far the frame reaches along the photo's width
hy = (w * |sin t| + h * |cos t|) / 2     and along its height
shrink = min(1, W / 2hx, H / 2hy)        w, h, hx and hy are multiplied by it
centre x is held within hx and W - hx, and centre y within hy and H - hy
```

The frame also never gets narrower or lower than 100 pixels, or than the photo itself where that is smaller. The maths is shared with the server, which fits the frame again before it cuts.

## Using react-easy-crop

The library's own limit let a corner go 260 pixels outside the photo in a trial at 30 degrees. With the limit above, no corner left it, and dragging back answered at once. So the assumption that the two might clash is settled.

- restrictPosition is false, cropSize is always given, and minZoom comes from the draft.
- CropPlacement (new) turns a frame into the library's crop and zoom, and a drag or a zoom back into a frame.
- The transform prop draws turn, mirror and tilt: `translate(X, Y) rotate(turn + tilt) scaleX(-1 when mirrored) scale(zoom)`.
- cropperProps takes the library's own keys away, with tabIndex -1 and an empty onKeyDown.
- The image is the preview of the whole photo, from PageApi.getWholePreviewUrl. It also shows what a saved crop hides.
- The library misses a new cropSize that comes with a new zoom, so CropStage makes it afresh for each size of the frame.
- The frame is the largest box of its shape within 90% of the area's width and height, measured by useFrameSize (new).
- main.tsx imports the library's CSS file, and disableAutomaticStylesInjection is set.

## The Grid

showGrid draws the thirds. While the tilt changes, and for one second after, the frame has the class tilting, and styles.css draws a line every twelfth of the frame through the library's cropAreaClassName.

## Keys

| Key                     | Does                              | Line in the shortcuts pane   |
|-------------------------|-----------------------------------|------------------------------|
| ArrowLeft, ArrowRight   | Tilt by 0.1 degrees left or right | Tilt a little                |
| Shift with either arrow | Tilt by 1 degree                  | Tilt more                    |
| +, =, -                 | Zoom in and out                   | Zoom in or out               |
| R                       | Reset                             | Reset the frame and the tilt |
| Enter                   | Save                              | Save                         |
| Escape                  | Cancel                            | Cancel                       |

The keys work while the slider has the focus. useShortcuts then stops the browser from moving the slider too. A positive tilt turns the photo clockwise, and is what the right arrow does.

## Warnings Before Saving

Under the controls, in the class blocker. Its line is kept when there is no warning, so that the first tilt does not move the photo.

- Tilted: "Saves a new photo, and archives the original."
- A live photo, tilted or not: "Saves a new photo without the motion, and archives the original."

## When Save Is Disabled

CropBlocker (new) gives the first that holds, as the button's title: "Saving", "Saving marks", "Changing an album", or "Nothing has changed". The last also covers a tilt of 0 with the frame as it started.

## Messages

The page shows them in its usual place above the view.

- After an edit: none, since the photo shows it.
- After a new photo: "Saved as NAME. The original is in Immich's archive."
- In an album the user may only view, also: "You may only view this album, so the new photo is not in it."
- Not redrawn in time: "The crop is saved, but Immich has not redrawn the photo yet. Reload the page in a moment."
- No full-size picture: "Immich has no full-size picture of this photo, so levelling it would lose detail. In Immich, switch on "Enable full-size image generation" under Administration, Settings, Image Settings. Then open the photo there and choose "Refresh thumbnails"."
- Immich refuses an edit: "Immich refused the crop: REASON."
- Immich has not read the new photo in time: "Immich has not finished reading the new photo, so the original is unchanged. Try again in a moment."
- Immich calls the upload a duplicate: "Immich took the new photo for one it already has."
- An album refuses the new photo: "ALBUM did not take the new photo, so the original is unchanged."
- Archiving got no answer: "Immich did not answer, so check in its archive whether the original is there."
- A photo without a size: "Immich does not know this photo's size, so it cannot be cropped."
- The photo cannot be opened in the tool: "The photo could not be opened for cropping. REASON"
- A photo of someone else: "This photo belongs to someone else, so it cannot be replaced."
- An animation or a 360 degree photo: "This page cannot crop an animation or a 360 degree photo."
- Half saved: "The original is archived, but not all of it was tidied up. REASON"
- A new photo left over: "NAME was uploaded and is still in Immich."
- Undone: "Crop undone."
- Undone, but not redrawn in time: "Crop undone, but Immich has not redrawn the photo yet. Reload the page in a moment."
- Undone, but for some albums: "Crop undone, but these albums did not take the original back: ALBUMS."
- Undone, but for the new photo: "Crop undone, but the new photo could not be moved to Immich's trash. REASON"
- Undo refused: "The crop could not be undone. REASON"
- Undo with the trash off: "Immich's trash is turned off, so the crop was not undone."
